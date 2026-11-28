// public/js/host.js

class HostClient {
  constructor(socket) {
    this.socket = socket;
    this.hostToken = sessionStorage.getItem('bot_or_not_host_token') || null;
    this.isAuthorized = false;
    this.currentState = null;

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

    try {
      const resp = await fetch('/api/host/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await resp.json();

      if (!resp.ok || !data.success) {
        throw new Error(data.error || 'Invalid password.');
      }

      this.hostToken = data.hostToken;
      sessionStorage.setItem('bot_or_not_host_token', this.hostToken);
      this.authenticateWithToken();
    } catch (err) {
      this.hostLoginError.textContent = err.message;
      this.hostLoginError.style.display = 'block';
    }
  }

  authenticateWithToken() {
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
    try {
      const resp = await fetch('/api/host/projector-token', { method: 'POST' });
      const data = await resp.json();
      if (data.success && data.token) {
        const projectorUrl = `/projector.html?token=${data.token}`;
        window.open(projectorUrl, 'BotOrNotProjector', 'width=1280,height=720,menubar=no,toolbar=no');
      } else {
        alert(data.error || 'Failed to generate presentation token.');
      }
    } catch (err) {
      alert('Error connecting projector window.');
    }
  }

  sendAction(action, params = {}) {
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

    this.hostPinDisplay.textContent = state.pin || '-';
    this.hostPlayerCountDisplay.textContent = state.playerCount || (state.players ? state.players.length : 0);
    this.hostPhaseDisplay.textContent = state.status.toUpperCase();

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
