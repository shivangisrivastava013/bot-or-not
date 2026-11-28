// public/js/network.js
// Universal Real-Time Adapter: Supports Socket.IO (when backend server exists)
// and WebRTC / PeerJS + BroadcastChannel (for GitHub Pages static hosting)

class UniversalNetworkBus {
  constructor() {
    this.mode = 'detecting'; // 'socketio' | 'p2p'
    this.handlers = new Map();
    this.socket = null;
    this.peer = null;
    this.connections = new Map(); // peerId -> DataConnection (Host only)
    this.hostConn = null; // DataConnection (Player/Projector only)
    this.bc = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('bot_or_not_channel') : null;
    this.role = 'player';
    this.pin = null;
    this.playerId = null;
    this.connected = false;

    if (this.bc) {
      this.bc.onmessage = (event) => {
        this.handleIncomingMessage(event.data);
      };
    }
  }

  init(role = 'player') {
    this.role = role;

    // Check if running on local node server with socket.io available
    const isStaticHosting = window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:';

    if (!isStaticHosting && typeof io !== 'undefined') {
      try {
        this.socket = io({
          reconnection: true,
          reconnectionAttempts: 3,
          timeout: 2500
        });

        this.socket.on('connect', () => {
          this.mode = 'socketio';
          this.connected = true;
          this.trigger('connect');
        });

        this.socket.on('disconnect', () => {
          this.connected = false;
          this.trigger('disconnect');
        });

        this.socket.on('connect_error', () => {
          // If socket.io connection fails (e.g. static site), fallback to P2P
          if (this.mode !== 'p2p') {
            this.initP2P();
          }
        });

        // Forward socket events
        const events = ['player_state_update', 'host_state_update', 'state_update'];
        events.forEach(evt => {
          this.socket.on(evt, (data) => this.trigger(evt, data));
        });

        return;
      } catch (e) {
        console.warn('[NETWORK] Socket.io init failed, falling back to P2P:', e);
      }
    }

    // Default to P2P WebRTC / BroadcastChannel for GitHub Pages
    this.initP2P();
  }

  initP2P() {
    this.mode = 'p2p';
    console.log('[NETWORK] Operating in static/P2P mode (WebRTC + BroadcastChannel) for GitHub Pages.');

    if (typeof Peer === 'undefined') {
      console.warn('[NETWORK] PeerJS not loaded yet, using BroadcastChannel.');
      this.connected = true;
      setTimeout(() => this.trigger('connect'), 100);
      return;
    }

    this.connected = true;
    setTimeout(() => this.trigger('connect'), 100);
  }

  setupHostP2P(pin, authoritativeEngine) {
    this.pin = pin;
    this.authoritativeEngine = authoritativeEngine;

    if (typeof Peer === 'undefined') return;

    try {
      const peerId = `gwics-bot-or-not-${pin}`;
      this.peer = new Peer(peerId, {
        debug: 1,
        config: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:global.stun.twilio.com:3478' }
          ]
        }
      });

      this.peer.on('open', (id) => {
        console.log('[HOST P2P] Room peer active on WebRTC:', id);
        this.trigger('p2p_ready', { peerId: id });
      });

      this.peer.on('connection', (conn) => {
        this.connections.set(conn.peer, conn);

        conn.on('data', async (data) => {
          await this.handleHostIncomingData(conn, data);
        });

        conn.on('close', () => {
          this.connections.delete(conn.peer);
        });
      });

      this.peer.on('error', (err) => {
        console.warn('[HOST P2P] Peer warning:', err.type);
      });
    } catch (e) {
      console.warn('[HOST P2P] Setup error:', e);
    }
  }

  setupClientP2P(pin) {
    this.pin = pin;
    if (typeof Peer === 'undefined') return;

    try {
      this.peer = new Peer({
        debug: 1,
        config: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:global.stun.twilio.com:3478' }
          ]
        }
      });

      this.peer.on('open', () => {
        const hostPeerId = `gwics-bot-or-not-${pin}`;
        this.hostConn = this.peer.connect(hostPeerId, { reliable: true });

        this.hostConn.on('open', () => {
          console.log('[CLIENT P2P] Connected to host peer:', hostPeerId);
          this.connected = true;
          this.trigger('connect');
        });

        this.hostConn.on('data', (data) => {
          this.handleIncomingMessage(data);
        });

        this.hostConn.on('close', () => {
          console.warn('[CLIENT P2P] Host connection closed');
        });
      });
    } catch (e) {
      console.warn('[CLIENT P2P] Connection error:', e);
    }
  }

  async handleHostIncomingData(conn, msg) {
    if (!this.authoritativeEngine || !msg || !msg.event) return;

    const { event, payload, ackId } = msg;

    if (event === 'player_join') {
      try {
        const res = await this.authoritativeEngine.joinPlayer(payload.pin, payload.displayName, payload.token, payload.isPracticeOnly);
        conn.send({ ackId, result: { success: true, ...res } });
        // Send state to player
        const playerState = await this.authoritativeEngine.getPlayerState(res.player.id);
        conn.send({ event: 'player_state_update', data: playerState });
      } catch (err) {
        conn.send({ ackId, result: { success: false, error: err.message } });
      }
    } else if (event === 'player_submit') {
      try {
        const q = this.authoritativeEngine.getActiveQuestion();
        const activeQId = q?.id || 'round_4_showdown';
        const isCorrect = (payload.chosenOption === (q?.answer || this.authoritativeEngine.session?.showdownMappings?.correctAnswer));

        const res = await window.ClientScoringEngine.submitAnswer(this.authoritativeEngine.session.id, payload.playerId, activeQId, payload.chosenOption, isCorrect, payload.actionId);
        conn.send({ ackId, result: res });

        const playerState = await this.authoritativeEngine.getPlayerState(payload.playerId);
        conn.send({ event: 'player_state_update', data: playerState });
        this.authoritativeEngine.broadcastState();
      } catch (err) {
        conn.send({ ackId, result: { success: false, error: err.message } });
      }
    } else if (event === 'player_buy_hint') {
      try {
        const q = this.authoritativeEngine.getActiveQuestion();
        const activeQId = q?.id || 'round_4_showdown';
        const res = await window.ClientScoringEngine.purchaseHint(this.authoritativeEngine.session.id, payload.playerId, activeQId, payload.actionId);
        conn.send({ ackId, result: { ...res, hintText: q?.hint } });

        const playerState = await this.authoritativeEngine.getPlayerState(payload.playerId);
        conn.send({ event: 'player_state_update', data: playerState });
      } catch (err) {
        conn.send({ ackId, result: { success: false, error: err.message } });
      }
    } else if (event === 'projector_join') {
      const state = await this.authoritativeEngine.getAudienceSafeState();
      conn.send({ ackId, result: { success: true, state } });
      conn.send({ event: 'state_update', data: state });
    }
  }

  handleIncomingMessage(msg) {
    if (!msg) return;
    if (msg.event) {
      this.trigger(msg.event, msg.data);
    }
    if (msg.ackId && this._pendingAcks && this._pendingAcks.has(msg.ackId)) {
      const callback = this._pendingAcks.get(msg.ackId);
      this._pendingAcks.delete(msg.ackId);
      callback(msg.result);
    }
  }

  emit(event, payload, callback) {
    if (this.mode === 'socketio' && this.socket && this.socket.connected) {
      this.socket.emit(event, payload, callback);
      return;
    }

    // P2P / BroadcastChannel fallback
    const ackId = 'ack_' + Math.random().toString(36).slice(2, 9);
    if (callback) {
      if (!this._pendingAcks) this._pendingAcks = new Map();
      this._pendingAcks.set(ackId, callback);
    }

    const message = { event, payload, ackId };

    if (this.hostConn && this.hostConn.open) {
      this.hostConn.send(message);
    }

    if (this.bc) {
      this.bc.postMessage(message);
    }
  }

  broadcast(event, data) {
    // Send to all WebRTC connections (Host -> players & projector)
    for (const conn of this.connections.values()) {
      if (conn.open) {
        conn.send({ event, data });
      }
    }
    // Also post to local BroadcastChannel for multi-tab rehearsal
    if (this.bc) {
      this.bc.postMessage({ event, data });
    }
    // Also trigger locally if subscribed
    this.trigger(event, data);
  }

  on(event, handler) {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, []);
    }
    this.handlers.get(event).push(handler);
  }

  trigger(event, data) {
    const list = this.handlers.get(event);
    if (list) {
      list.forEach(h => {
        try { h(data); } catch (e) { console.error('[BUS HANDLER ERROR]', e); }
      });
    }
  }
}

window.UniversalNetworkBus = UniversalNetworkBus;
