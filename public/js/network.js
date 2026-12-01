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
    this.playerConnections = new Map(); // playerId -> DataConnection (Host only)
    this.hostConn = null; // DataConnection (Player/Projector only)
    this.bc = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('bot_or_not_channel') : null;
    this.role = 'player';
    this.pin = '123456';
    this.playerId = null;
    this.isHost = false;
    this.connected = false;
    this.authoritativeEngine = null;
    this.tabId = 'tab_' + Math.random().toString(36).slice(2, 10);
    this._pendingAcks = new Map();
    this._peerReadyPromise = null;

    if (this.bc) {
      this.bc.onmessage = async (event) => {
        await this.handleBroadcastMessage(event.data);
      };
    }
  }

  init(role = 'player') {
    this.role = role;

    // Check if running on static host (GitHub Pages / file:) or Node server with Socket.IO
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
    // IMPORTANT: Players and projectors do NOT spin up a competing host engine!
    // Only HostClient.unlockClientConsole() promotes this tab to Host.
    setTimeout(() => this.trigger('connect'), 50);
  }

  activateHostEngine(pin = '123456') {
    this.isHost = true;
    this.pin = pin;
    if (!window.activeClientGameManager && typeof ClientGameManager !== 'undefined') {
      window.activeClientGameManager = new ClientGameManager(this);
      window.activeClientGameManager.initSession(pin);
    } else if (window.activeClientGameManager) {
      window.activeClientGameManager.bus = this;
      if (window.activeClientGameManager.session?.pin !== pin) {
        window.activeClientGameManager.initSession(pin);
      } else {
        this.setupHostP2P(pin, window.activeClientGameManager);
      }
    }
    this.authoritativeEngine = window.activeClientGameManager;
    if (this.bc) {
      this.bc.postMessage({ hostReady: true, pin: this.pin });
    }
    return this.authoritativeEngine;
  }

  ensureEngine() {
    if (this.isHost && !this.authoritativeEngine && typeof ClientGameManager !== 'undefined') {
      return this.activateHostEngine(this.pin || '123456');
    }
    return this.authoritativeEngine;
  }

  setupHostP2P(pin, authoritativeEngine) {
    this.pin = pin;
    this.isHost = true;
    this.authoritativeEngine = authoritativeEngine;

    if (typeof Peer === 'undefined') return;
    if (this.peer && !this.peer.destroyed && this.peer.id === `gwics-bot-${pin}`) return;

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

        conn.on('open', () => {
          // Immediately push current state to newly connected projector or phone
          if (this.authoritativeEngine) {
            conn.send({ event: 'state_update', data: this.authoritativeEngine.getAudienceSafeState() });
          }
        });

        conn.on('data', async (data) => {
          await this.handleHostIncomingData(conn, data);
        });

        conn.on('close', () => {
          this.connections.delete(conn.peer);
          if (conn._playerId) {
            this.playerConnections.delete(conn._playerId);
          }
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
    if (this.isHost) return Promise.resolve(false);
    if (this.hostConn && this.hostConn.open && this._connectedPin === pin) {
      return Promise.resolve(true);
    }
    if (this._peerReadyPromise && this._connectedPin === pin) {
      return this._peerReadyPromise;
    }

    if (typeof Peer === 'undefined') {
      return Promise.resolve(false);
    }

    this._connectedPin = pin;
    this._peerReadyPromise = new Promise((resolve) => {
      let settled = false;
      const finish = (ok) => {
        if (!settled) {
          settled = true;
          resolve(ok);
        }
      };

      const timeoutId = setTimeout(() => finish(false), 3500);

      try {
        const connectToHost = () => {
          const hostPeerId = `gwics-bot-${pin}`;
          this.hostConn = this.peer.connect(hostPeerId, { reliable: true });

          this.hostConn.on('open', () => {
            clearTimeout(timeoutId);
            console.log('[CLIENT P2P] Connected to host peer:', hostPeerId);
            this.connected = true;
            this.trigger('connect');
            finish(true);
          });

          this.hostConn.on('data', (data) => {
            this.handleIncomingMessage(data);
          });

          this.hostConn.on('close', () => {
            this.hostConn = null;
            this._peerReadyPromise = null;
          });

          this.hostConn.on('error', () => {
            clearTimeout(timeoutId);
            finish(false);
          });
        };

        if (this.peer && !this.peer.destroyed && this.peer.open) {
          connectToHost();
        } else {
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
            connectToHost();
          });

          this.peer.on('error', (err) => {
            console.warn('[CLIENT P2P] Peer warning:', err.type);
            if (err.type === 'peer-unavailable') {
              clearTimeout(timeoutId);
              this._peerReadyPromise = null;
              finish(false);
            }
          });
        }
      } catch (e) {
        clearTimeout(timeoutId);
        console.warn('[CLIENT P2P] Connection error:', e);
        finish(false);
      }
    });

    return this._peerReadyPromise;
  }

  async processHostRpc(event, payload = {}, sourceConn = null) {
    const engine = this.authoritativeEngine;
    if (!engine) return { success: false, error: 'Host engine is not initialized.' };

    if (event === 'player_join') {
      const pin = payload.pin || engine.session?.pin || '123456';
      const res = await engine.joinPlayer(pin, payload.displayName, payload.token, payload.isPracticeOnly);
      if (sourceConn) {
        sourceConn._playerId = res.player.id;
        this.playerConnections.set(res.player.id, sourceConn);
      }
      const playerState = engine.getPlayerState(res.player.id);
      return { success: true, ...res, state: playerState };
    }

    if (event === 'player_submit') {
      const pId = sourceConn?._playerId || payload.playerId || this.playerId || 'p_local';
      const q = engine.getActiveQuestion();
      const roundObj = (engine.session?.currentRound >= 1 && engine.session?.currentRound <= 4)
        ? engine.session.structuredRounds[engine.session.currentRound - 1]
        : null;
      const isTiebreaker = Boolean(q?.isTiebreaker || roundObj?.isTiebreaker || engine.session?.currentRound === 4);
      const speedBonusXp = roundObj?.speedBonusXp || q?.speedBonusXp || 50;
      const isUnscored = Boolean(q?.isPractice || roundObj?.isUnscored);
      const isCorrect = (payload.chosenOption === q?.answer);

      const res = await ClientScoringEngine.submitAnswer(
        engine.session.id,
        pId,
        q?.id || payload.questionId || 'q_active',
        payload.chosenOption,
        isCorrect,
        payload.actionId,
        isUnscored,
        isTiebreaker,
        speedBonusXp
      );

      const playerState = engine.getPlayerState(pId);
      if (sourceConn && sourceConn.open) {
        sourceConn.send({ event: 'player_state_update', data: playerState });
      }
      engine.broadcastState();
      return { ...res, state: playerState };
    }

    if (event === 'player_buy_hint') {
      const pId = sourceConn?._playerId || payload.playerId || this.playerId || 'p_local';
      const q = engine.getActiveQuestion();
      if (q?.isPractice) {
        return { success: true, hintText: q.hint, balance: 100 };
      }
      if (engine.session?.currentRound === 4) {
        return { success: false, error: 'No hints allowed during Tiebreaker round.' };
      }
      const res = await ClientScoringEngine.purchaseHint(
        engine.session.id,
        pId,
        q?.id || payload.questionId || 'q_active',
        payload.actionId
      );
      const playerState = engine.getPlayerState(pId);
      if (sourceConn && sourceConn.open) {
        sourceConn.send({ event: 'player_state_update', data: playerState });
      }
      return { ...res, hintText: q?.hint, state: playerState };
    }

    if (event === 'projector_join') {
      return { success: true, state: engine.getAudienceSafeState() };
    }

    if (event === 'start_game_now') {
      engine.startQuickGame();
      return { success: true };
    }

    return { success: false, error: 'Unsupported RPC event: ' + event };
  }

  async handleHostIncomingData(conn, msg) {
    if (!this.isHost || !this.authoritativeEngine || !msg || !msg.event) return;
    let result;
    try {
      result = await this.processHostRpc(msg.event, msg.payload || {}, conn);
    } catch (err) {
      result = { success: false, error: err.message };
    }
    if (msg.ackId && conn && conn.open) {
      conn.send({ ackId: msg.ackId, result });
    }
  }

  async handleBroadcastMessage(msg) {
    if (!msg) return;

    // 1. Incoming RPC from another local tab -> handled strictly by the Host tab
    if (msg.rpc && this.isHost && this.authoritativeEngine) {
      let result;
      try {
        result = await this.processHostRpc(msg.event, msg.payload || {}, null);
      } catch (err) {
        result = { success: false, error: err.message };
      }
      if (msg.ackId && this.bc) {
        this.bc.postMessage({
          rpcReply: true,
          targetTabId: msg.fromTabId,
          ackId: msg.ackId,
          result
        });
      }
      return;
    }

    // 2. Incoming RPC reply back to the calling tab
    if (msg.rpcReply && msg.targetTabId === this.tabId) {
      if (msg.ackId && this._pendingAcks.has(msg.ackId)) {
        const cb = this._pendingAcks.get(msg.ackId);
        this._pendingAcks.delete(msg.ackId);
        cb(msg.result);
      }
      return;
    }

    // 3. Targeted or shared state updates
    if (msg.event === 'player_state_update' && msg.targetPlayerId) {
      if (this.playerId === msg.targetPlayerId) {
        this.trigger('player_state_update', msg.data);
      }
      return;
    }

    if (msg.hostReady && !this.isHost) {
      this.trigger('host_ready', msg);
      return;
    }

    await this.handleIncomingMessage(msg);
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

  async emit(event, payload = {}, callback) {
    if (this.mode === 'socketio' && this.socket && this.socket.connected) {
      this.socket.emit(event, payload, callback);
      return;
    }

    // Static P2P / GitHub Pages mode
    // Case A: Host tab acting locally (Host Controls unlocked in THIS tab)
    if (this.isHost && this.authoritativeEngine) {
      try {
        if (event === 'player_join') {
          const res = await this.processHostRpc(event, payload, null);
          this.playerId = res.player.id;
          if (typeof callback === 'function') callback(res);
          this.trigger('player_state_update', res.state);
          return;
        }
        const res = await this.processHostRpc(event, { ...payload, playerId: this.playerId }, null);
        if (typeof callback === 'function') callback(res);
        if (res.state) this.trigger('player_state_update', res.state);
        return;
      } catch (err) {
        if (typeof callback === 'function') callback({ success: false, error: err.message });
        return;
      }
    }

    // Case B: Remote Player or Projector connecting to Host (via BroadcastChannel or PeerJS)
    const pin = payload.pin || this.pin || '123456';
    const ackId = 'ack_' + Math.random().toString(36).slice(2, 9);
    const rpcPayload = { ...payload, playerId: payload.playerId || this.playerId };

    let timeoutHandle = null;
    if (typeof callback === 'function') {
      const wrappedCallback = (res) => {
        if (timeoutHandle) clearTimeout(timeoutHandle);
        if (res && res.player?.id) {
          this.playerId = res.player.id;
        }
        callback(res);
      };
      this._pendingAcks.set(ackId, wrappedCallback);

      timeoutHandle = setTimeout(() => {
        if (this._pendingAcks.has(ackId)) {
          this._pendingAcks.delete(ackId);
          callback({
            success: false,
            error: `Could not reach Host room ${pin}. Please make sure the Organizer has unlocked Host Controls, then try again.`
          });
        }
      }, 4500);
    }

    // Always try BroadcastChannel first for zero-latency cross-tab communication on same machine
    if (this.bc) {
      this.bc.postMessage({
        rpc: true,
        fromTabId: this.tabId,
        event,
        payload: rpcPayload,
        ackId
      });
    }

    // Also send over WebRTC PeerJS to reach Host on another laptop/device
    if (!this.hostConn || !this.hostConn.open) {
      await this.setupClientP2P(pin);
    }
    if (this.hostConn && this.hostConn.open) {
      this.hostConn.send({ event, payload: rpcPayload, ackId });
    }
  }

  broadcast(event, data, targetPlayerId = null) {
    for (const conn of this.connections.values()) {
      if (conn.open) {
        if (targetPlayerId && conn._playerId !== targetPlayerId) continue;
        conn.send({ event, data });
      }
    }
    if (this.bc) {
      this.bc.postMessage(targetPlayerId ? { event, data, targetPlayerId } : { event, data });
    }
    if (!targetPlayerId || targetPlayerId === this.playerId) {
      this.trigger(event, data);
    }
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
