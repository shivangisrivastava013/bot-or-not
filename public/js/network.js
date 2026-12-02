// public/js/network.js
// Universal Real-Time Adapter: Authoritative Node/Socket.IO Backend + Strict P2P/BroadcastChannel Fallback

class UniversalNetworkBus {
  constructor() {
    this.mode = 'detecting'; // 'socketio' | 'p2p' | 'offline'
    this.handlers = new Map();
    this.socket = null;
    this.peer = null;
    this.connections = new Map(); // peerId -> DataConnection (Host only)
    this.playerConnections = new Map(); // playerId -> DataConnection (Host only)
    this.hostConn = null; // DataConnection (Player/Projector only)
    this.bc = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('bot_or_not_channel') : null;
    this.role = 'player';
    this.pin = '';
    this.playerId = null;
    this.isHost = false;
    this.connected = false;
    this.authoritativeEngine = null;
    this.tabId = 'tab_' + Math.random().toString(36).slice(2, 10);
    this._pendingAcks = new Map();
    this._peerReadyPromise = null;
    this._reconnectTimer = null;
    this._reconnectAttempts = 0;

    if (this.bc) {
      this.bc.onmessage = async (event) => {
        await this.handleBroadcastMessage(event.data);
      };
    }
  }

  getApiBase() {
    try {
      const params = new URLSearchParams(window.location.search);
      const qUrl = params.get('backend') || params.get('server');
      if (qUrl) {
        const clean = qUrl.replace(/\/+$/, '');
        if (typeof localStorage !== 'undefined') localStorage.setItem('bot_or_not_backend_url', clean);
        return clean;
      }
      if (typeof window !== 'undefined' && window.BOT_OR_NOT_BACKEND_URL) {
        return String(window.BOT_OR_NOT_BACKEND_URL).replace(/\/+$/, '');
      }
      if (typeof document !== 'undefined') {
        const hostname = (typeof window !== 'undefined' && window.location) ? window.location.hostname : '';
        const isLocalHost = (hostname === 'localhost' || hostname === '127.0.0.1');
        const meta = document.querySelector('meta[name="backend-url"]');
        if (!isLocalHost && meta && meta.content && meta.content.trim()) {
          return meta.content.trim().replace(/\/+$/, '');
        }
      }
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('bot_or_not_backend_url');
        if (saved && saved.trim()) return saved.trim().replace(/\/+$/, '');
      }
    } catch {}
    return '';
  }

  setBackendUrl(url) {
    const clean = (url || '').trim().replace(/\/+$/, '');
    if (typeof localStorage !== 'undefined') {
      if (clean) localStorage.setItem('bot_or_not_backend_url', clean);
      else localStorage.removeItem('bot_or_not_backend_url');
    }
  }

  getMediaUrl(mediaId, type = 'image', isPractice = false) {
    if (!mediaId) return '';
    if (isPractice || String(mediaId).startsWith('practice_')) {
      return `./media/${mediaId}.${type === 'audio' ? 'mp3' : 'png'}`;
    }
    const base = this.getApiBase();
    return `${base}/api/media/${encodeURIComponent(mediaId)}`;
  }

  async init(role = 'player') {
    this.role = role;
    const apiBase = this.getApiBase();
    const isGitHubPages = typeof window !== 'undefined' && (window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:');

    if ((!isGitHubPages || apiBase) && typeof io !== 'undefined') {
      const connectedBackend = await this.tryConnectBackend(apiBase);
      if (connectedBackend) return;
    }

    // Fallback to P2P mode (honest initial state: disconnected until connected to a live host)
    this.initP2P();
  }

  async tryConnectBackend(apiBase = '', attempt = 1) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 8000);
      const resp = await fetch(`${apiBase}/api/health`, { signal: controller.signal, credentials: 'include' });
      clearTimeout(t);
      const ct = resp.headers.get('content-type') || '';
      if (!resp.ok || !ct.includes('application/json')) return false;

      const health = await resp.json();
      if (!health || health.status !== 'ok') return false;

      if (this.socket) {
        try { this.socket.disconnect(); } catch {}
      }

      this.socket = apiBase ? io(apiBase, {
        withCredentials: true,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000
      }) : io({
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000
      });

      this.mode = 'socketio';

      this.socket.on('connect', () => {
        this.mode = 'socketio';
        this.connected = true;
        this._reconnectAttempts = 0;
        this.trigger('connect');
      });

      this.socket.on('disconnect', () => {
        this.connected = false;
        this.trigger('disconnect');
      });

      const events = ['player_state_update', 'host_state_update', 'state_update'];
      events.forEach(evt => {
        this.socket.on(evt, (data) => this.trigger(evt, data));
      });

      return true;
    } catch (err) {
      if (attempt < 2 && apiBase) {
        await new Promise(r => setTimeout(r, 1000));
        return this.tryConnectBackend(apiBase, attempt + 1);
      }
      return false;
    }
  }

  initP2P() {
    this.mode = 'p2p';
    this.connected = false;
    // Honest connectivity: do NOT report 'connect' before actual Host connection exists!
    this.trigger('disconnect');
  }

  activateHostEngine(pin = '123456', customPack = null) {
    this.isHost = true;
    this.pin = pin;
    this.connected = true;
    if (!window.activeClientGameManager && typeof ClientGameManager !== 'undefined') {
      window.activeClientGameManager = new ClientGameManager(this);
      if (customPack || !window.activeClientGameManager.restoreLocalSession()) {
        window.activeClientGameManager.initSession(pin, customPack);
      }
    } else if (window.activeClientGameManager) {
      window.activeClientGameManager.bus = this;
      if (customPack) {
        window.activeClientGameManager.initSession(pin, customPack);
      } else if (!window.activeClientGameManager.session) {
        window.activeClientGameManager.initSession(pin, null);
      } else {
        this.setupHostP2P(window.activeClientGameManager.session.pin, window.activeClientGameManager);
      }
    }
    this.authoritativeEngine = window.activeClientGameManager;
    this.trigger('connect');
    if (this.bc) {
      this.bc.postMessage({ hostReady: true, pin: this.authoritativeEngine?.session?.pin || pin });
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
    this.connected = true;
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
        this.trigger('p2p_ready', { peerId: id });
      });

      this.peer.on('connection', (conn) => {
        this.connections.set(conn.peer, conn);

        conn.on('open', () => {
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
        console.warn('[HOST P2P] Peer warning:', err.type);
      });
    } catch (e) {
      console.warn('[HOST P2P] Setup error:', e);
    }
  }

  scheduleReconnect(pin) {
    if (this.isHost || this.mode !== 'p2p' || !pin || this._reconnectTimer) return;
    const delay = Math.min(5000, 1500 * Math.pow(1.5, this._reconnectAttempts));
    this._reconnectAttempts++;
    this._reconnectTimer = setTimeout(async () => {
      this._reconnectTimer = null;
      this._peerReadyPromise = null;
      const ok = await this.setupClientP2P(pin);
      if (!ok) {
        this.scheduleReconnect(pin);
      }
    }, delay);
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
            if (this._reconnectTimer) {
              clearTimeout(this._reconnectTimer);
              this._reconnectTimer = null;
            }
            this._reconnectAttempts = 0;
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
            this.connected = false;
            this.trigger('disconnect');
            this.scheduleReconnect(pin);
          });

          this.hostConn.on('error', () => {
            clearTimeout(timeoutId);
            this.connected = false;
            this.trigger('disconnect');
            finish(false);
            this.scheduleReconnect(pin);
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

          this.peer.on('disconnected', () => {
            this.connected = false;
            this.trigger('disconnect');
            this.scheduleReconnect(pin);
          });

          this.peer.on('error', (err) => {
            console.warn('[CLIENT P2P] Peer error:', err.type);
            if (err.type === 'peer-unavailable') {
              clearTimeout(timeoutId);
              this._peerReadyPromise = null;
              this.connected = false;
              this.trigger('disconnect');
              finish(false);
            }
          });
        }
      } catch (e) {
        clearTimeout(timeoutId);
        finish(false);
      }
    });

    return this._peerReadyPromise;
  }

  /**
   * Authoritative P2P RPC validation & execution (mirrors server/index.js security rules)
   */
  async processHostRpc(event, payload = {}, sourceConn = null) {
    const engine = this.authoritativeEngine;
    if (!engine || !engine.session) {
      return { success: false, error: 'No active Host session is running.' };
    }

    const session = engine.session;

    if (event === 'player_join') {
      const pin = payload.pin || session.pin;
      const res = await engine.joinPlayer(pin, payload.displayName, payload.token, payload.isPracticeOnly);
      if (sourceConn) {
        sourceConn._playerId = res.player.id;
        this.playerConnections.set(res.player.id, sourceConn);
      }
      const playerState = engine.getPlayerState(res.player.id);
      return { success: true, ...res, state: playerState };
    }

    if (event === 'player_submit') {
      const pId = sourceConn?._playerId || payload.playerId || this.playerId;
      if (!pId || !engine.players.has(pId)) {
        return { success: false, error: 'Player is not registered in this session.' };
      }

      if (session.status !== 'question_active' && session.status !== 'practice_active') {
        return { success: false, error: 'Submissions are currently locked.' };
      }
      if (session.isPaused) {
        return { success: false, error: 'Submissions cannot be accepted while question is paused.' };
      }
      if (!session.deadlineMs || Date.now() > session.deadlineMs) {
        return { success: false, error: 'Submission deadline has passed.' };
      }

      const q = engine.getActiveQuestion();
      if (!q || !q.id) {
        return { success: false, error: 'No active question.' };
      }
      if (!payload.questionId || payload.questionId !== q.id) {
        return { success: false, error: 'Submitted question ID does not match active question.' };
      }
      if (!Array.isArray(q.options) || !q.options.includes(payload.chosenOption)) {
        return { success: false, error: 'Invalid option selected.' };
      }

      const isCorrect = (payload.chosenOption === q.answer);
      const res = await ClientScoringEngine.submitAnswer(
        session.id,
        pId,
        q.id,
        payload.chosenOption,
        isCorrect,
        payload.actionId
      );

      if (!res.success) {
        return { success: false, error: res.reason || 'Submission rejected.' };
      }

      if (q.isPractice) {
        engine.revealPracticeQuestion();
      } else {
        const playerState = engine.getPlayerState(pId);
        if (sourceConn && sourceConn.open) {
          sourceConn.send({ event: 'player_state_update', data: playerState });
        }
        engine.broadcastState();
      }

      return { ...res, state: engine.getPlayerState(pId) };
    }

    if (event === 'player_buy_hint') {
      const pId = sourceConn?._playerId || payload.playerId || this.playerId;
      if (!pId || !engine.players.has(pId)) {
        return { success: false, error: 'Player is not registered in this session.' };
      }

      if (session.status !== 'question_active' && session.status !== 'practice_active') {
        return { success: false, error: 'Hints can only be purchased while a question is active.' };
      }
      if (session.isPaused) {
        return { success: false, error: 'Hints cannot be purchased while paused.' };
      }
      if (!session.deadlineMs || Date.now() > session.deadlineMs) {
        return { success: false, error: 'Question deadline has passed.' };
      }

      const q = engine.getActiveQuestion();
      if (!q || !q.id) {
        return { success: false, error: 'No active question.' };
      }
      if (!payload.questionId || payload.questionId !== q.id) {
        return { success: false, error: 'Submitted question ID does not match active question.' };
      }
      if (session.currentRound === 4) {
        return { success: false, error: 'No hints allowed during Tiebreaker round.' };
      }

      if (q.isPractice) {
        return { success: true, hintText: q.hint, balance: 100 };
      }

      const res = await ClientScoringEngine.purchaseHint(session.id, pId, q.id, payload.actionId);
      if (!res.success) {
        return { success: false, error: res.reason || 'Hint purchase rejected.' };
      }

      const playerState = engine.getPlayerState(pId);
      if (sourceConn && sourceConn.open) {
        sourceConn.send({ event: 'player_state_update', data: playerState });
      }
      engine.broadcastState();
      return { ...res, hintText: q.hint, state: playerState };
    }

    if (event === 'projector_join') {
      return { success: true, state: engine.getAudienceSafeState() };
    }

    if (event === 'projector_audio_finished') {
      if (session.status === 'audio_playback') {
        engine.openAudioVotingPeriod();
      }
      return { success: true, status: session.status };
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

    if (msg.rpcReply && msg.targetTabId === this.tabId) {
      if (msg.ackId && this._pendingAcks.has(msg.ackId)) {
        const cb = this._pendingAcks.get(msg.ackId);
        this._pendingAcks.delete(msg.ackId);
        this.connected = true;
        this.trigger('connect');
        cb(msg.result);
      }
      return;
    }

    if (msg.event === 'player_state_update' && msg.targetPlayerId) {
      if (this.playerId === msg.targetPlayerId) {
        this.connected = true;
        this.trigger('connect');
        this.trigger('player_state_update', msg.data);
      }
      return;
    }

    if (msg.hostReady && !this.isHost) {
      this.connected = true;
      this.trigger('connect');
      this.trigger('host_ready', msg);
      return;
    }

    await this.handleIncomingMessage(msg);
  }

  async handleIncomingMessage(msg) {
    if (!msg) return;
    if (msg.event) {
      if (msg.event === 'state_update' && !this.connected && !this.isHost) {
        this.connected = true;
        this.trigger('connect');
      }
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

    // Same-tab Host local execution
    if (this.isHost && this.authoritativeEngine) {
      try {
        const res = await this.processHostRpc(event, { ...payload, playerId: payload.playerId || this.playerId }, null);
        if (event === 'player_join' && res?.player?.id) {
          this.playerId = res.player.id;
        }
        if (typeof callback === 'function') callback(res);
        if (res?.state && event.startsWith('player_')) {
          this.trigger('player_state_update', res.state);
        }
        return;
      } catch (err) {
        if (typeof callback === 'function') callback({ success: false, error: err.message });
        return;
      }
    }

    // Remote Player / Projector via BroadcastChannel and/or PeerJS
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
            error: `Could not reach Host room ${pin}. Please make sure the Organizer server or Host Console is active, then try again.`
          });
        }
      }, 4500);
    }

    if (this.bc) {
      this.bc.postMessage({
        rpc: true,
        fromTabId: this.tabId,
        event,
        payload: rpcPayload,
        ackId
      });
    }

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
