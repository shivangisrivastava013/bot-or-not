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
    this.pin = '123456';
    this.playerId = null;
    this.connected = false;
    this.authoritativeEngine = null;

    if (this.bc) {
      this.bc.onmessage = async (event) => {
        await this.handleIncomingMessage(event.data);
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
          reconnectionAttempts: 2,
          timeout: 2000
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
          if (this.mode !== 'p2p') {
            this.initP2P();
          }
        });

        const events = ['player_state_update', 'host_state_update', 'state_update'];
        events.forEach(evt => {
          this.socket.on(evt, (data) => this.trigger(evt, data));
        });

        return;
      } catch (e) {
        console.warn('[NETWORK] Socket.io init failed, falling back to P2P:', e);
      }
    }

    // Static hosting mode (GitHub Pages)
    this.initP2P();
  }

  initP2P() {
    this.mode = 'p2p';
    this.connected = true;

    // Ensure game engine exists locally
    this.ensureEngine();

    setTimeout(() => this.trigger('connect'), 50);
  }

  ensureEngine() {
    if (!this.authoritativeEngine && typeof ClientGameManager !== 'undefined') {
      if (!window.activeClientGameManager) {
        window.activeClientGameManager = new ClientGameManager(this);
        window.activeClientGameManager.initSession('123456');
      }
      this.authoritativeEngine = window.activeClientGameManager;
    }
    return this.authoritativeEngine;
  }

  setupHostP2P(pin, authoritativeEngine) {
    this.pin = pin;
    this.authoritativeEngine = authoritativeEngine;

    if (typeof Peer === 'undefined') return;

    try {
      const peerId = `gwics-bot-${pin}`;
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
        console.warn('[HOST P2P] Peer info:', err.type);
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
        const hostPeerId = `gwics-bot-${pin}`;
        this.hostConn = this.peer.connect(hostPeerId, { reliable: true });

        this.hostConn.on('open', () => {
          console.log('[CLIENT P2P] Connected to host peer:', hostPeerId);
          this.connected = true;
          this.trigger('connect');
        });

        this.hostConn.on('data', (data) => {
          this.handleIncomingMessage(data);
        });
      });
    } catch (e) {
      console.warn('[CLIENT P2P] Connection error:', e);
    }
  }

  async handleHostIncomingData(conn, msg) {
    const engine = this.authoritativeEngine;
    if (!engine || !msg || !msg.event) return;
    if (!this.playerConnections) this.playerConnections = new Map();

    const { event, payload = {}, ackId } = msg;
    let result = { success: false };

    try {
      if (event === 'player_join') {
        const pin = payload.pin || engine.session?.pin || '123456';
        const res = await engine.joinPlayer(pin, payload.displayName, payload.token, payload.isPracticeOnly);
        conn._playerId = res.player.id;
        this.playerConnections.set(res.player.id, conn);
        const playerState = engine.getPlayerState(res.player.id);
        result = { success: true, ...res, state: playerState };
      } else if (event === 'player_submit') {
        const pId = conn._playerId || payload.playerId || 'p_remote';
        const q = engine.getActiveQuestion();
        const roundObj = (engine.session?.currentRound >= 1 && engine.session?.currentRound <= 5)
          ? engine.session.structuredRounds[engine.session.currentRound - 1]
          : null;
        const isTiebreaker = Boolean(q?.isTiebreaker || roundObj?.isTiebreaker || engine.session?.currentRound === 5);
        const speedBonusXp = roundObj?.speedBonusXp || q?.speedBonusXp || 50;
        const isUnscored = Boolean(q?.isPractice || q?.isUnscored || engine.session?.currentRound === 4);
        const isCorrect = (payload.chosenOption === q?.answer);
        result = await ClientScoringEngine.submitAnswer(
          engine.session.id,
          pId,
          q?.id || 'q_active',
          payload.chosenOption,
          isCorrect,
          payload.actionId,
          isUnscored,
          isTiebreaker,
          speedBonusXp
        );
        engine.broadcastState();
      } else if (event === 'projector_join') {
        result = { success: true, state: engine.getAudienceSafeState() };
      }
    } catch (err) {
      result = { success: false, error: err.message };
    }

    if (ackId && conn && conn.open) {
      conn.send({ ackId, result });
    }
  }

  async handleIncomingMessage(msg) {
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

  async emit(event, payload, callback) {
    if (this.mode === 'socketio' && this.socket && this.socket.connected) {
      this.socket.emit(event, payload, callback);
      return;
    }

    // Static mode (GitHub Pages)
    const engine = this.ensureEngine();

    if (engine) {
      if (event === 'player_join') {
        try {
          const pin = payload.pin || '123456';
          const res = await engine.joinPlayer(pin, payload.displayName, payload.token, payload.isPracticeOnly);
          this.playerId = res.player.id;
          const playerState = engine.getPlayerState(res.player.id);

          if (typeof callback === 'function') {
            callback({ success: true, ...res, state: playerState });
          }
          this.trigger('player_state_update', playerState);

          if (payload.isPracticeOnly) {
            engine.launchPracticeQuestion(0);
          } else {
            this.broadcast('state_update', engine.getAudienceSafeState());
          }
          return;
        } catch (err) {
          if (typeof callback === 'function') {
            callback({ success: false, error: err.message });
          }
          return;
        }
      }

      if (event === 'next_practice') {
        engine.nextPracticeQuestion();
        const pId = this.playerId || payload?.playerId || 'p_local';
        const playerState = engine.getPlayerState(pId);
        if (typeof callback === 'function') {
          callback({ success: true, state: playerState });
        }
        this.trigger('player_state_update', playerState);
        this.broadcast('state_update', engine.getAudienceSafeState());
        return;
      }

      if (event === 'exit_practice') {
        engine.exitPractice();
        const pId = this.playerId || payload?.playerId || 'p_local';
        const playerState = engine.getPlayerState(pId);
        if (typeof callback === 'function') {
          callback({ success: true, state: playerState });
        }
        this.trigger('player_state_update', playerState);
        this.broadcast('state_update', engine.getAudienceSafeState());
        return;
      }

      if (event === 'start_game_now') {
        engine.startRoundIntro(1);
        engine.launchCurrentQuestion();
        return;
      }

      if (event === 'player_submit') {
        try {
          const q = engine.getActiveQuestion();
          const roundObj = (engine.session?.currentRound >= 1 && engine.session?.currentRound <= 5)
            ? engine.session.structuredRounds[engine.session.currentRound - 1]
            : null;
          const isTiebreaker = Boolean(q?.isTiebreaker || roundObj?.isTiebreaker || engine.session?.currentRound === 5);
          const speedBonusXp = roundObj?.speedBonusXp || q?.speedBonusXp || 50;
          const activeQId = q?.id || 'q_active';
          const isCorrect = (payload.chosenOption === q?.answer);
          const isUnscored = Boolean(q?.isPractice || q?.isUnscored || engine.session?.currentRound === 4);

          const res = await ClientScoringEngine.submitAnswer(
            engine.session.id,
            this.playerId || 'p_local',
            activeQId,
            payload.chosenOption,
            isCorrect,
            payload.actionId,
            isUnscored,
            isTiebreaker,
            speedBonusXp
          );

          if (typeof callback === 'function') {
            callback(res);
          }

          // If in practice mode, reveal immediately so player can learn
          if (q?.isPractice) {
            engine.revealPracticeQuestion();
          }

          const playerState = engine.getPlayerState(this.playerId || 'p_local');
          this.trigger('player_state_update', playerState);
          this.broadcast('state_update', engine.getAudienceSafeState());
          return;
        } catch (err) {
          if (typeof callback === 'function') {
            callback({ success: false, error: err.message });
          }
          return;
        }
      }

      if (event === 'player_buy_hint') {
        try {
          const q = engine.getActiveQuestion();
          const activeQId = q?.id || 'q_active';

          if (q?.isPractice) {
            if (typeof callback === 'function') {
              callback({ success: true, hintText: q.hint, balance: 100 });
            }
            return;
          }

          const res = await ClientScoringEngine.purchaseHint(
            engine.session.id,
            this.playerId || 'p_local',
            activeQId,
            payload.actionId
          );

          if (typeof callback === 'function') {
            callback({ ...res, hintText: q?.hint });
          }

          const playerState = engine.getPlayerState(this.playerId || 'p_local');
          this.trigger('player_state_update', playerState);
          return;
        } catch (err) {
          if (typeof callback === 'function') {
            callback({ success: false, error: err.message });
          }
          return;
        }
      }

      if (event === 'projector_join') {
        const state = engine.getAudienceSafeState();
        if (typeof callback === 'function') {
          callback({ success: true, state });
        }
        this.trigger('state_update', state);
        return;
      }
    }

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
    for (const conn of this.connections.values()) {
      if (conn.open) {
        conn.send({ event, data });
      }
    }
    if (this.bc) {
      this.bc.postMessage({ event, data });
    }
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
        try { h(data); } catch (e) { console.error('[BUS ERROR]', e); }
      });
    }
  }
}

window.UniversalNetworkBus = UniversalNetworkBus;
