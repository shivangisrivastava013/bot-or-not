// public/js/host.js

class HostClient {
  constructor(socket) {
    this.socket = socket;
    this.hostToken = sessionStorage.getItem('bot_or_not_host_token') || null;
    this.isAuthorized = false;
    this.currentState = null;
    this.localEngine = null;

    this.initDOM();
    this.bindEvents();
    if (this.hostToken) {
      this.authenticateWithToken();
    }
  }

  initDOM() {
    this.hostDrawer = document.getElementById('hostDrawer');
    this.openHostDrawerBtn = document.getElementById('openHostDrawerBtn');
    this.closeHostDrawerBtn = document.getElementById('closeHostDrawerBtn');

    this.hostAuthGate = document.getElementById('hostAuthGate');
    this.hostPasswordInput = document.getElementById('hostPasswordInput');
    this.hostLoginBtn = document.getElementById('hostLoginBtn');
    this.hostLoginError = document.getElementById('hostLoginError');
    this.hostControlsPanel = document.getElementById('hostControlsPanel');

    this.hostPinDisplay = document.getElementById('hostPinDisplay');
    this.hostPlayerCountDisplay = document.getElementById('hostPlayerCountDisplay');
    this.hostPhaseDisplay = document.getElementById('hostPhaseDisplay');
    this.hostLeaseBadge = document.getElementById('hostLeaseBadge');
    this.hostConnectProjectorBtn = document.getElementById('hostConnectProjectorBtn');

    this.hAdvanceIntroBtn = document.getElementById('hAdvanceIntroBtn');
    this.hLaunchPracticeBtn = document.getElementById('hLaunchPracticeBtn');
    this.hStartRound1Btn = document.getElementById('hStartRound1Btn');
    this.hStartRound2Btn = document.getElementById('hStartRound2Btn');
    this.hStartRound3Btn = document.getElementById('hStartRound3Btn');
    this.hStartRound4Btn = document.getElementById('hStartRound4Btn');

    this.hStartCountdownBtn = document.getElementById('hStartCountdownBtn');
    this.hLockSubmissionsBtn = document.getElementById('hLockSubmissionsBtn');
    this.hRevealAnswerBtn = document.getElementById('hRevealAnswerBtn');
    this.hNextQuestionBtn = document.getElementById('hNextQuestionBtn');

    this.hPauseTimerBtn = document.getElementById('hPauseTimerBtn');
    this.hResumeTimerBtn = document.getElementById('hResumeTimerBtn');
    this.hReplayAudioBtn = document.getElementById('hReplayAudioBtn');

    this.hostAnswerKeyBox = document.getElementById('hostAnswerKeyBox');
    this.hostAnswerKeyText = document.getElementById('hostAnswerKeyText');
    this.hostTellText = document.getElementById('hostTellText');

    this.hVoidQuestionBtn = document.getElementById('hVoidQuestionBtn');
    this.voidConfirmModal = document.getElementById('voidConfirmModal');
    this.voidReasonInput = document.getElementById('voidReasonInput');
    this.cancelVoidBtn = document.getElementById('cancelVoidBtn');
    this.confirmVoidBtn = document.getElementById('confirmVoidBtn');

    this.hManualAdjustBtn = document.getElementById('hManualAdjustBtn');
    this.hExportResultsBtn = document.getElementById('hExportResultsBtn');
  }

  bindEvents() {
    this.openHostDrawerBtn.addEventListener('click', () => {
      this.hostDrawer.classList.add('open');
    });

    this.closeHostDrawerBtn.addEventListener('click', () => {
      this.hostDrawer.classList.remove('open');
    });

    this.hostLoginBtn.addEventListener('click', () => {
      this.loginWithPassword(this.hostPasswordInput.value);
    });

    this.hostPasswordInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.loginWithPassword(this.hostPasswordInput.value);
    });

    this.hostConnectProjectorBtn.addEventListener('click', () => {
      this.connectProjectorWindow();
    });

    // Flow controls
    this.hAdvanceIntroBtn.addEventListener('click', () => this.sendAction('advance_intro'));
    this.hLaunchPracticeBtn.addEventListener('click', () => this.sendAction('launch_practice'));
    this.hStartRound1Btn.addEventListener('click', () => this.sendAction('start_round', { roundNumber: 1 }));
    this.hStartRound2Btn.addEventListener('click', () => this.sendAction('start_round', { roundNumber: 2 }));
    this.hStartRound3Btn.addEventListener('click', () => this.sendAction('start_round', { roundNumber: 3 }));
    this.hStartRound4Btn.addEventListener('click', () => this.sendAction('start_round', { roundNumber: 4 }));

    this.hStartCountdownBtn.addEventListener('click', () => this.sendAction('start_countdown'));
    this.hLockSubmissionsBtn.addEventListener('click', () => this.sendAction('lock_submissions'));
    this.hRevealAnswerBtn.addEventListener('click', () => this.sendAction('reveal_answer'));
    this.hNextQuestionBtn.addEventListener('click', () => this.sendAction('next_question'));

    this.hPauseTimerBtn.addEventListener('click', () => this.sendAction('pause_timer'));
    this.hResumeTimerBtn.addEventListener('click', () => this.sendAction('resume_timer'));
    this.hReplayAudioBtn.addEventListener('click', () => this.sendAction('replay_audio'));

    // Void Question Modal
    this.hVoidQuestionBtn.addEventListener('click', () => {
      this.voidConfirmModal.classList.add('open');
    });
    this.cancelVoidBtn.addEventListener('click', () => {
      this.voidConfirmModal.classList.remove('open');
    });
    this.confirmVoidBtn.addEventListener('click', () => {
      const reason = this.voidReasonInput.value.trim() || 'Host voided question';
      this.voidConfirmModal.classList.remove('open');
      this.sendAction('void_question', { reason });
    });

    // Manual XP Adjustment
    this.hManualAdjustBtn.addEventListener('click', () => {
      this.promptManualAdjustment();
    });

    // CSV Export
    this.hExportResultsBtn.addEventListener('click', () => {
      this.exportResultsCsv();
    });

    // Host state listener
    this.socket.on('host_state_update', (state) => {
      this.handleHostStateUpdate(state);
    });
  }

  async loginWithPassword(password) {
    if (!password) return;
    this.hostLoginError.style.display = 'none';

    const isStatic = window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:';

    if (isStatic) {
      // Client-side authentication on GitHub Pages
      if (password === 'gwics2026' || password === 'admin') {
        this.unlockClientConsole();
        return;
      } else {
        this.hostLoginError.textContent = 'Invalid organizer password. (Default is gwics2026)';
        this.hostLoginError.style.display = 'block';
        return;
      }
    }

    try {
      const resp = await fetch('/api/host/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // Fallback for static hosting if fetch reaches 404 HTML
        if (password === 'gwics2026' || password === 'admin') {
          this.unlockClientConsole();
          return;
        }
        throw new Error('Invalid response from server.');
      }

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || 'Invalid password.');
      }

      this.hostToken = data.hostToken;
      sessionStorage.setItem('bot_or_not_host_token', this.hostToken);
      this.authenticateWithToken();
    } catch (err) {
      // Fallback check
      if (password === 'gwics2026' || password === 'admin') {
        this.unlockClientConsole();
      } else {
        this.hostLoginError.textContent = err.message || 'Invalid organizer password.';
        this.hostLoginError.style.display = 'block';
      }
    }
  }

  unlockClientConsole() {
    this.isAuthorized = true;
    this.hostAuthGate.style.display = 'none';
    this.hostControlsPanel.style.display = 'block';

    // Initialize in-browser game engine
    const pin = '123456';
    if (!window.activeClientGameManager) {
      window.activeClientGameManager = new ClientGameManager(this.socket);
      window.activeClientGameManager.initSession(pin);
    }
    this.localEngine = window.activeClientGameManager;

    const hostState = this.localEngine.getHostState();
    this.handleHostStateUpdate(hostState);
    this.localEngine.broadcastState();
  }

  authenticateWithToken() {
    if (this.socket.mode === 'p2p') {
      this.unlockClientConsole();
      return;
    }
    this.socket.emit('host_auth', { hostToken: this.hostToken }, (res) => {
      if (res && res.success) {
        this.isAuthorized = true;
        this.hostAuthGate.style.display = 'none';
        this.hostControlsPanel.style.display = 'block';
        this.handleHostStateUpdate(res.state);
      } else {
        sessionStorage.removeItem('bot_or_not_host_token');
        this.hostToken = null;
        this.hostAuthGate.style.display = 'block';
        this.hostControlsPanel.style.display = 'none';
      }
    });
  }

  async connectProjectorWindow() {
    const isStatic = window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:';
    const pin = this.currentState?.pin || '123456';

    if (isStatic || this.localEngine) {
      const projectorUrl = `./projector.html?pin=${pin}`;
      window.open(projectorUrl, 'BotOrNotProjector', 'width=1280,height=720,menubar=no,toolbar=no');
      return;
    }

    try {
      const resp = await fetch('/api/host/projector-token', { method: 'POST' });
      const contentType = resp.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await resp.json();
        if (data.success && data.token) {
          const projectorUrl = `./projector.html?token=${data.token}&pin=${pin}`;
          window.open(projectorUrl, 'BotOrNotProjector', 'width=1280,height=720,menubar=no,toolbar=no');
          return;
        }
      }
    } catch {}

    // Fallback direct open
    window.open(`./projector.html?pin=${pin}`, 'BotOrNotProjector', 'width=1280,height=720,menubar=no,toolbar=no');
  }

  sendAction(action, params = {}) {
    if (this.localEngine) {
      // Execute in-browser engine
      switch (action) {
        case 'advance_intro':
          this.localEngine.advanceToIntro();
          break;
        case 'launch_practice':
          this.localEngine.launchPracticeQuestion();
          break;
        case 'reveal_practice':
          this.localEngine.revealPracticeQuestion();
          break;
        case 'start_round':
          this.localEngine.startRoundIntro(params.roundNumber);
          break;
        case 'start_countdown':
          this.localEngine.startPreparationCountdown();
          break;
        case 'pause_timer':
          this.localEngine.pauseTimer();
          break;
        case 'resume_timer':
          this.localEngine.resumeTimer();
          break;
        case 'lock_submissions':
          this.localEngine.lockSubmissions();
          break;
        case 'reveal_answer':
          this.localEngine.revealAnswer();
          break;
        case 'next_question':
          this.localEngine.nextQuestion();
          break;
        case 'void_question':
          this.localEngine.voidQuestion(params.reason);
          break;
      }
      return;
    }

    this.socket.emit('host_action', { action, params }, (res) => {
      if (res && !res.success) {
        alert(res.error || 'Action failed.');
      }
    });
  }

  promptManualAdjustment() {
    const players = this.currentState?.players || [];
    if (players.length === 0) {
      alert('No players in session to adjust.');
      return;
    }

    const nameList = players.map((p, i) => `${i + 1}. ${p.display_name} (${p.id})`).join('\n');
    const choice = prompt(`Select player number to adjust:\n${nameList}`);
    if (!choice) return;

    const idx = parseInt(choice, 10) - 1;
    const targetPlayer = players[idx];
    if (!targetPlayer) return;

    const deltaStr = prompt(`Enter XP delta for ${targetPlayer.display_name} (e.g. +50 or -25):`);
    if (!deltaStr) return;
    const deltaXp = parseInt(deltaStr, 10);
    if (isNaN(deltaXp)) return;

    const reason = prompt('Enter mandatory reason for score adjustment:');
    if (!reason || !reason.trim()) {
      alert('Adjustment cancelled: reason is strictly mandatory.');
      return;
    }

    this.sendAction('host_adjust_score', {
      playerId: targetPlayer.id,
      deltaXp,
      reason: reason.trim()
    });
  }

  handleHostStateUpdate(state) {
    if (!state) return;
    this.currentState = state;

    this.hostPinDisplay.textContent = state.pin || '123456';
    this.hostPlayerCountDisplay.textContent = state.playerCount || (state.players ? state.players.length : 0);
    this.hostPhaseDisplay.textContent = (state.status || 'lobby').toUpperCase();

    // Answer key & forensic tells
    if (state.activeQuestionAnswer) {
      this.hostAnswerKeyBox.style.display = 'block';
      this.hostAnswerKeyText.textContent = `Correct: ${state.activeQuestionAnswer}`;
      this.hostTellText.textContent = `Tell: ${state.activeQuestionTell || ''} (${state.activeQuestionProvenance || ''})`;
    } else {
      this.hostAnswerKeyBox.style.display = 'none';
    }
  }

  exportResultsCsv() {
    const standings = this.currentState?.standings || [];
    if (standings.length === 0) {
      alert('No score data to export yet.');
      return;
    }

    let csv = 'Rank,Player Name,Player ID,Final XP Balance\n';
    standings.forEach(s => {
      csv += `${s.rank},"${s.displayName.replace(/"/g, '""')}",${s.playerId},${s.balance}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BOT_OR_NOT_Results_${this.currentState?.pin || 'session'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

window.HostClient = HostClient;
