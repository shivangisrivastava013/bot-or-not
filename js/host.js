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
    this.socket.on('connect', () => {
      if (this.hostToken && !this.isAuthorized) {
        this.authenticateWithToken();
      }
    });
  }

  initDOM() {
    this.hostDrawer = document.getElementById('hostDrawer');
    this.openHostDrawerBtn = document.getElementById('openHostDrawerBtn');
    this.closeHostDrawerBtn = document.getElementById('closeHostDrawerBtn');

    this.hostAuthGate = document.getElementById('hostAuthGate');
    this.hostBackendUrlInput = document.getElementById('hostBackendUrlInput');
    this.hostPasswordInput = document.getElementById('hostPasswordInput');
    if (this.hostBackendUrlInput && this.socket.getApiBase) {
      this.hostBackendUrlInput.value = this.socket.getApiBase() || '';
    }
    this.hostLoginBtn = document.getElementById('hostLoginBtn');
    this.hostLoginError = document.getElementById('hostLoginError');
    this.hostControlsPanel = document.getElementById('hostControlsPanel');

    this.hQuickStartGameBtn = document.getElementById('hQuickStartGameBtn');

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
    this.hShowStandingsBtn = document.getElementById('hShowStandingsBtn');

    this.hStartCountdownBtn = document.getElementById('hStartCountdownBtn');
    this.hLockSubmissionsBtn = document.getElementById('hLockSubmissionsBtn');
    this.hRevealAnswerBtn = document.getElementById('hRevealAnswerBtn');
    this.hNextQuestionBtn = document.getElementById('hNextQuestionBtn');

    this.hPauseTimerBtn = document.getElementById('hPauseTimerBtn');
    this.hResumeTimerBtn = document.getElementById('hResumeTimerBtn');
    this.hReplayAudioBtn = document.getElementById('hReplayAudioBtn');
    this.hOpenAudioVotingBtn = document.getElementById('hOpenAudioVotingBtn');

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
    this.hNewSessionBtn = document.getElementById('hNewSessionBtn');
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
    if (this.hShowStandingsBtn) {
      this.hShowStandingsBtn.addEventListener('click', () => this.sendAction('show_standings'));
    }

    this.hStartCountdownBtn.addEventListener('click', () => this.sendAction('start_countdown'));
    this.hLockSubmissionsBtn.addEventListener('click', () => this.sendAction('lock_submissions'));
    this.hRevealAnswerBtn.addEventListener('click', () => this.sendAction('reveal_answer'));
    this.hNextQuestionBtn.addEventListener('click', () => this.sendAction('next_question'));

    this.hPauseTimerBtn.addEventListener('click', () => this.sendAction('pause_timer'));
    this.hResumeTimerBtn.addEventListener('click', () => this.sendAction('resume_timer'));
    this.hReplayAudioBtn.addEventListener('click', () => this.sendAction('replay_audio'));
    if (this.hOpenAudioVotingBtn) {
      this.hOpenAudioVotingBtn.addEventListener('click', () => this.sendAction('open_audio_voting'));
    }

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

    // New Game / Reset Session
    if (this.hNewSessionBtn) {
      this.hNewSessionBtn.addEventListener('click', () => {
        if (confirm('Start a brand-new game session with a new Room PIN and reset all test players & scores?')) {
          this.sendAction('create_session');
        }
      });
    }

    // Host state listener
    this.socket.on('host_state_update', (state) => {
      this.handleHostStateUpdate(state);
    });
  }

  async loginWithPassword(password) {
    if (!password) return;
    this.hostLoginError.style.display = 'none';

    const customBase = this.hostBackendUrlInput ? this.hostBackendUrlInput.value.trim().replace(/\/+$/, '') : '';
    if (this.socket.setBackendUrl && this.hostBackendUrlInput) {
      this.socket.setBackendUrl(customBase);
    }
    const apiBase = customBase || (this.socket.getApiBase ? this.socket.getApiBase() : '');

    try {
      const resp = await fetch(`${apiBase}/api/host/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password })
      });

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Backend API unreachable at ' + (apiBase || window.location.origin) + '. Deploy or connect your Node server.');
      }

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || 'Invalid organizer password. Please try again.');
      }

      this.hostToken = data.hostToken;
      sessionStorage.setItem('bot_or_not_host_token', this.hostToken);

      if (this.socket.mode !== 'socketio' && this.socket.tryConnectBackend) {
        await this.socket.tryConnectBackend(apiBase);
      }
      this.authenticateWithToken();
    } catch (err) {
      this.hostLoginError.textContent = err.message || 'Invalid organizer password. Please try again.';
      this.hostLoginError.style.display = 'block';
    }
  }

  authenticateWithToken() {
    if (this.socket.mode !== 'socketio') return;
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
    const pin = this.currentState?.pin || '';
    const apiBase = this.socket.getApiBase ? this.socket.getApiBase() : '';
    let tokenParam = '';
    try {
      const headers = this.hostToken ? { Authorization: `Bearer ${this.hostToken}` } : {};
      const resp = await fetch(`${apiBase}/api/host/projector-token`, {
        method: 'POST',
        headers,
        credentials: 'include'
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.token) tokenParam = `&token=${encodeURIComponent(data.token)}`;
      }
    } catch {}
    const serverParam = apiBase ? `&backend=${encodeURIComponent(apiBase)}` : '';
    const projectorUrl = `./projector.html?pin=${encodeURIComponent(pin)}${tokenParam}${serverParam}`;
    window.open(projectorUrl, 'BotOrNotProjector', 'width=1280,height=720,menubar=no,toolbar=no');
  }

  sendAction(action, params = {}) {
    if (this.localEngine) {
      switch (action) {
        case 'create_session':
          this.localEngine.initSession(Math.floor(100000 + Math.random() * 900000).toString());
          break;
        case 'quick_start':
          this.localEngine.startQuickGame();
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
        case 'open_audio_voting':
          this.localEngine.openAudioVotingPeriod();
          break;
        case 'replay_audio':
          this.localEngine.replayAudio();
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
        case 'show_standings':
          this.localEngine.showStandings();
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

    this.sendAction('host_adjust_score', {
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

    // Adapt buttons & prompt cues based on phase
    const status = state.status;
    if (this.hStartCountdownBtn) {
      this.hStartCountdownBtn.textContent = (status === 'round_intro')
        ? `▶ Launch Q1 Countdown`
        : `Launch Question`;
    }
    if (this.hReplayAudioBtn) {
      this.hReplayAudioBtn.disabled = !(status === 'question_active' && state.question?.type === 'audio' && !state.audioReplayed);
    }
    if (this.hOpenAudioVotingBtn) {
      this.hOpenAudioVotingBtn.disabled = (status !== 'audio_playback');
    }
    if (status === 'question_active' || status === 'audio_playback') {
      this.hStartCountdownBtn.disabled = true;
      this.hLockSubmissionsBtn.disabled = (status === 'audio_playback');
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
