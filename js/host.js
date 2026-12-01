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

    this.hQuickStartGameBtn = document.getElementById('hQuickStartGameBtn');
    this.hostOpenWriterBtn = document.getElementById('hostOpenWriterBtn');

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
    this.hStartRound5Btn = document.getElementById('hStartRound5Btn');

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

    if (this.hQuickStartGameBtn) {
      this.hQuickStartGameBtn.addEventListener('click', () => {
        this.sendAction('quick_start');
      });
    }

    if (this.hostOpenWriterBtn) {
      this.hostOpenWriterBtn.addEventListener('click', () => {
        window.open('./writer.html', 'BotOrNotWriter', 'width=1000,height=700');
      });
    }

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
    if (this.hStartRound5Btn) {
      this.hStartRound5Btn.addEventListener('click', () => this.sendAction('start_round', { roundNumber: 5 }));
    }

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
      if (password === 'gwics2026' || password === 'admin') {
        this.unlockClientConsole();
        return;
      } else {
        this.hostLoginError.textContent = 'Invalid organizer password. Please try again.';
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
        if (password === 'gwics2026' || password === 'admin') {
          this.unlockClientConsole();
          return;
        }
        throw new Error('Invalid response from server.');
      }

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || 'Invalid organizer password. Please try again.');
      }

      this.hostToken = data.hostToken;
      sessionStorage.setItem('bot_or_not_host_token', this.hostToken);
      this.authenticateWithToken();
    } catch (err) {
      if (password === 'gwics2026' || password === 'admin') {
        this.unlockClientConsole();
      } else {
        this.hostLoginError.textContent = 'Invalid organizer password. Please try again.';
        this.hostLoginError.style.display = 'block';
      }
    }
  }

  unlockClientConsole() {
    this.isAuthorized = true;
    this.hostAuthGate.style.display = 'none';
    this.hostControlsPanel.style.display = 'block';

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
    const pin = this.currentState?.pin || '123456';
    const projectorUrl = `./projector.html?pin=${pin}`;
    window.open(projectorUrl, 'BotOrNotProjector', 'width=1280,height=720,menubar=no,toolbar=no');
  }

  sendAction(action, params = {}) {
    if (!this.localEngine && typeof ClientGameManager !== 'undefined') {
      this.localEngine = this.socket.ensureEngine();
    }

    if (this.localEngine) {
      switch (action) {
        case 'quick_start':
          if (this.localEngine.startQuickGame) {
            this.localEngine.startQuickGame();
          } else {
            this.localEngine.startRoundIntro(1);
            this.localEngine.startPreparationCountdown();
          }
          break;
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

    if (action === 'quick_start') {
      this.socket.emit('start_game_now', {});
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

    const playerNames = players.map((p, idx) => `${idx + 1}. ${p.displayName} (${p.id})`).join('\n');
    const playerSelection = prompt(`Select player number to adjust:\n${playerNames}`);
    const selectedIdx = parseInt(playerSelection, 10) - 1;

    if (isNaN(selectedIdx) || selectedIdx < 0 || selectedIdx >= players.length) {
      alert('Invalid player selection.');
      return;
    }

    const player = players[selectedIdx];
    const deltaStr = prompt(`Enter XP adjustment for ${player.displayName} (positive or negative, e.g. +50 or -25):`);
    const deltaXp = parseInt(deltaStr, 10);

    if (isNaN(deltaXp) || deltaXp === 0) {
      alert('Invalid XP delta.');
      return;
    }

    const reason = prompt('Enter a required organizer audit reason for this adjustment:');
    if (!reason || !reason.trim()) {
      alert('A valid reason is required for the audit ledger.');
      return;
    }

    this.sendAction('manual_adjust_xp', {
      playerId: player.id,
      deltaXp,
      reason: reason.trim()
    });
  }

  exportResultsCsv() {
    const standings = this.currentState?.standings || [];
    if (standings.length === 0) {
      alert('No scores to export yet.');
      return;
    }

    let csv = 'Rank,Player,Balance XP\n';
    standings.forEach(s => {
      csv += `${s.rank},"${s.displayName.replace(/"/g, '""')}",${s.balance}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bot-or-not-results-pin${this.currentState?.pin || '123456'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  handleHostStateUpdate(state) {
    if (!state) return;
    this.currentState = state;

    this.hostPinDisplay.textContent = state.pin || '-';
    this.hostPlayerCountDisplay.textContent = state.playerCount || (state.players ? state.players.length : 0);
    this.hostPhaseDisplay.textContent = (state.status || 'LOBBY').toUpperCase();

    if (state.activeQuestionAnswer) {
      this.hostAnswerKeyBox.style.display = 'block';
      this.hostAnswerKeyText.textContent = state.activeQuestionAnswer;
      this.hostTellText.textContent = state.activeQuestionTell || state.activeQuestionProvenance || 'No additional clues.';
    } else {
      this.hostAnswerKeyBox.style.display = 'none';
    }

    // Adapt buttons based on phase
    const status = state.status;
    if (status === 'question_active') {
      this.hStartCountdownBtn.disabled = true;
      this.hLockSubmissionsBtn.disabled = false;
      this.hRevealAnswerBtn.disabled = true;
    } else if (status === 'locked') {
      this.hStartCountdownBtn.disabled = true;
      this.hLockSubmissionsBtn.disabled = true;
      this.hRevealAnswerBtn.disabled = false;
    } else if (status === 'reveal' || status === 'practice_reveal') {
      this.hStartCountdownBtn.disabled = false;
      this.hLockSubmissionsBtn.disabled = true;
      this.hRevealAnswerBtn.disabled = true;
    } else {
      this.hStartCountdownBtn.disabled = false;
      this.hLockSubmissionsBtn.disabled = true;
      this.hRevealAnswerBtn.disabled = true;
    }
  }
}

window.HostClient = HostClient;
