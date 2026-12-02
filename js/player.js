// public/js/player.js

class PlayerClient {
  constructor(socket) {
    this.socket = socket;
    this.playerToken = localStorage.getItem('bot_or_not_player_token') || null;
    this.playerId = localStorage.getItem('bot_or_not_player_id') || null;
    this.displayName = localStorage.getItem('bot_or_not_display_name') || '';
    this.roomPin = localStorage.getItem('bot_or_not_room_pin') || '';
    this.currentState = null;
    this.clockOffset = 0;
    this.timerInterval = null;

    this.initDOM();
    this.bindEvents();
    this.checkExistingSession();
  }

  initDOM() {
    this.lobbyScreen = document.getElementById('lobbyScreen');
    this.waitingScreen = document.getElementById('waitingScreen');
    this.questionScreen = document.getElementById('questionScreen');
    this.standingsScreen = document.getElementById('standingsScreen');

    this.joinForm = document.getElementById('joinForm');
    this.pinInput = document.getElementById('pinInput');
    this.nameInput = document.getElementById('nameInput');
    this.joinBtn = document.getElementById('joinBtn');
    this.startPracticeBtn = document.getElementById('startPracticeBtn');
    this.lobbyHostBtn = document.getElementById('lobbyHostBtn');
    this.soundToggleBtn = document.getElementById('soundToggleBtn');

    this.waitingStageIcon = document.getElementById('waitingStageIcon');
    this.welcomePlayerName = document.getElementById('welcomePlayerName');
    this.waitingBalanceBadge = document.getElementById('waitingBalanceBadge');
    this.waitingXpBalance = document.getElementById('waitingXpBalance');
    this.waitingStatusText = document.getElementById('waitingStatusText');
    this.waitingCountdownHero = document.getElementById('waitingCountdownHero');
    this.waitingRoomPin = document.getElementById('waitingRoomPin');
    this.waitingPracticeBtn = document.getElementById('waitingPracticeBtn');
    this.waitingPracticeContainer = document.getElementById('waitingPracticeContainer');
    this.lobbyPracticeContainer = document.getElementById('lobbyPracticeContainer');

    this.roundLoreCard = document.getElementById('roundLoreCard');
    this.roundLoreTag = document.getElementById('roundLoreTag');
    this.roundLoreTitle = document.getElementById('roundLoreTitle');
    this.roundLoreText = document.getElementById('roundLoreText');

    this.playerXpBadge = document.getElementById('playerXpBadge');
    this.headerXpCount = document.getElementById('headerXpCount');

    // Practice Navigation
    this.practiceTopBar = document.getElementById('practiceTopBar');
    this.practiceStepIndicator = document.getElementById('practiceStepIndicator');
    this.exitPracticeBtn = document.getElementById('exitPracticeBtn');
    this.practiceNavButtons = document.getElementById('practiceNavButtons');
    this.nextPracticeBtn = document.getElementById('nextPracticeBtn');
    this.finishPracticeBtn = document.getElementById('finishPracticeBtn');

    this.questionCategory = document.getElementById('questionCategory');
    this.questionTimer = document.getElementById('questionTimer');
    this.tiebreakerSpeedBadge = document.getElementById('tiebreakerSpeedBadge');
    this.tiebreakerSpeedBadgeText = document.getElementById('tiebreakerSpeedBadgeText');
    this.questionPrompt = document.getElementById('questionPrompt');
    this.mediaContainer = document.getElementById('mediaContainer');
    this.questionImage = document.getElementById('questionImage');
    this.audioListenBox = document.getElementById('audioListenBox');
    this.playerAudioSubject = document.getElementById('playerAudioSubject');
    this.audioWaveformVisualizer = document.getElementById('audioWaveformVisualizer');
    this.audioProgressFill = document.getElementById('audioProgressFill');
    this.audioTimeDisplay = document.getElementById('audioTimeDisplay');
    this.playerAudioPlayBtn = document.getElementById('playerAudioPlayBtn');
    this.playerAudioPlayIcon = document.getElementById('playerAudioPlayIcon');
    this.playerAudioPlayText = document.getElementById('playerAudioPlayText');
    this.playerAudioReplayBtn = document.getElementById('playerAudioReplayBtn');
    this.playerAudioElement = document.getElementById('playerAudioElement');
    this.passagesContainer = document.getElementById('passagesContainer');
    this.passageAText = document.getElementById('passageAText');
    this.passageBText = document.getElementById('passageBText');

    this.choicesGrid = document.getElementById('choicesGrid');
    this.lockConfirmationBanner = document.getElementById('lockConfirmationBanner');
    this.lockedAnswerText = document.getElementById('lockedAnswerText');
    this.lockedScoreFeedback = document.getElementById('lockedScoreFeedback');
    this.lockedCurrentScore = document.getElementById('lockedCurrentScore');
    this.lockedScoreDelta = document.getElementById('lockedScoreDelta');

    this.hintSection = document.getElementById('hintSection');
    this.buyHintBtn = document.getElementById('buyHintBtn');
    this.hintContentBox = document.getElementById('hintContentBox');
    this.hintTextDisplay = document.getElementById('hintTextDisplay');
    this.hintConfirmModal = document.getElementById('hintConfirmModal');
    this.hintConfirmText = document.getElementById('hintConfirmText');
    this.cancelHintBtn = document.getElementById('cancelHintBtn');
    this.confirmHintBtn = document.getElementById('confirmHintBtn');

    this.revealResultCard = document.getElementById('revealResultCard');
    this.resultHeadline = document.getElementById('resultHeadline');
    this.resultStats = document.getElementById('resultStats');
    this.resultTellText = document.getElementById('resultTellText');
    this.resultProvenance = document.getElementById('resultProvenance');

    this.standingsTitle = document.getElementById('standingsTitle');
    this.standingsSubtitle = document.getElementById('standingsSubtitle');
    this.myStandingBanner = document.getElementById('myStandingBanner');
    this.standingsTableBody = document.getElementById('standingsTableBody');
    this.connectionDot = document.getElementById('connectionDot');
    this.connectionStatusLabel = document.getElementById('connectionStatusLabel');
    this.reconnectBanner = document.getElementById('reconnectBanner');
    this.isLocalPracticeMode = false;
    this.localPracticeIndex = 0;
    this.localPracticeSubmitted = null;
    this.localPracticeHintUnlocked = false;
    this.lastRoundSeen = 0;
  }

  bindEvents() {
    this.joinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.joinGame(this.pinInput.value.trim(), this.nameInput.value.trim());
    });

    this.startPracticeBtn.addEventListener('click', () => {
      this.startLocalPractice(0);
    });

    if (this.lobbyHostBtn) {
      this.lobbyHostBtn.addEventListener('click', () => {
        const hostDrawer = document.getElementById('hostDrawer');
        if (hostDrawer) hostDrawer.classList.add('open');
      });
    }

    if (this.soundToggleBtn) {
      this.soundToggleBtn.addEventListener('click', () => {
        if (window.soundFX) {
          const on = window.soundFX.toggle();
          this.soundToggleBtn.textContent = on ? '🔊' : '🔇';
        }
      });
    }

    if (this.waitingPracticeBtn) {
      this.waitingPracticeBtn.addEventListener('click', () => {
        this.startLocalPractice(0);
      });
    }

    if (this.exitPracticeBtn) {
      this.exitPracticeBtn.addEventListener('click', () => {
        this.exitPractice();
      });
    }

    if (this.finishPracticeBtn) {
      this.finishPracticeBtn.addEventListener('click', () => {
        this.exitPractice();
      });
    }

    if (this.nextPracticeBtn) {
      this.nextPracticeBtn.addEventListener('click', () => {
        this.nextPractice();
      });
    }

    this.buyHintBtn.addEventListener('click', () => {
      const q = this.currentState?.question;
      if (q?.isPractice) {
        // Free instant clue in practice
        this.purchaseHint();
      } else {
        this.showHintConfirmation();
      }
    });

    this.cancelHintBtn.addEventListener('click', () => {
      this.hintConfirmModal.classList.remove('open');
    });

    this.confirmHintBtn.addEventListener('click', () => {
      this.hintConfirmModal.classList.remove('open');
      this.purchaseHint();
    });

    // Tactile Player-Side Audio Controls
    if (this.playerAudioElement) {
      this.playerAudioElement.addEventListener('timeupdate', () => {
        if (!this.playerAudioElement.duration) return;
        const cur = this.playerAudioElement.currentTime;
        const dur = this.playerAudioElement.duration;
        const pct = Math.min(100, Math.max(0, (cur / dur) * 100));
        if (this.audioProgressFill) this.audioProgressFill.style.width = `${pct}%`;
        if (this.audioTimeDisplay) {
          const curM = Math.floor(cur / 60);
          const curS = Math.floor(cur % 60).toString().padStart(2, '0');
          const durM = Math.floor(dur / 60);
          const durS = Math.floor(dur % 60).toString().padStart(2, '0');
          this.audioTimeDisplay.textContent = `${curM}:${curS} / ${durM}:${durS}`;
        }
      });

      this.playerAudioElement.addEventListener('play', () => {
        if (this.audioWaveformVisualizer) this.audioWaveformVisualizer.classList.add('is-playing');
        if (this.playerAudioPlayBtn) this.playerAudioPlayBtn.classList.add('is-playing');
        if (this.playerAudioPlayIcon) this.playerAudioPlayIcon.textContent = '⏸';
        if (this.playerAudioPlayText) this.playerAudioPlayText.textContent = 'Pause Audio';
      });

      this.playerAudioElement.addEventListener('pause', () => {
        if (this.audioWaveformVisualizer) this.audioWaveformVisualizer.classList.remove('is-playing');
        if (this.playerAudioPlayBtn) this.playerAudioPlayBtn.classList.remove('is-playing');
        if (this.playerAudioPlayIcon) this.playerAudioPlayIcon.textContent = '▶';
        if (this.playerAudioPlayText) this.playerAudioPlayText.textContent = 'Play Audio';
      });

      this.playerAudioElement.addEventListener('ended', () => {
        if (this.audioWaveformVisualizer) this.audioWaveformVisualizer.classList.remove('is-playing');
        if (this.playerAudioPlayBtn) this.playerAudioPlayBtn.classList.remove('is-playing');
        if (this.playerAudioPlayIcon) this.playerAudioPlayIcon.textContent = '↺';
        if (this.playerAudioPlayText) this.playerAudioPlayText.textContent = 'Replay Clip';
      });
    }

    if (this.playerAudioPlayBtn) {
      this.playerAudioPlayBtn.addEventListener('click', () => {
        if (!this.playerAudioElement) return;
        if (this.playerAudioElement.paused) {
          this.playerAudioElement.play().catch(e => console.warn('Audio play prevented:', e));
        } else {
          this.playerAudioElement.pause();
        }
      });
    }

    if (this.playerAudioReplayBtn) {
      this.playerAudioReplayBtn.addEventListener('click', () => {
        if (!this.playerAudioElement) return;
        this.playerAudioElement.currentTime = 0;
        this.playerAudioElement.play().catch(e => console.warn('Audio replay prevented:', e));
      });
    }

    // Personalized player updates from Host
    this.socket.on('player_state_update', (state) => {
      this.handleStateUpdate(state);
    });

    // Fallback room-wide updates (guarantees participant UI launches immediately across BroadcastChannel & WebRTC)
    this.socket.on('state_update', (state) => {
      if (!state || !this.playerId) return;
      if (state.status === 'practice_active' || state.status === 'practice_reveal') return;
      const myStanding = (state.standings || []).find(s => s.playerId === this.playerId);
      // If Host reset or started after player joined, auto-rejoin silently
      if (state.standings && state.standings.length >= 0 && !myStanding && this.playerToken && this.roomPin && !this._rejoining) {
        this._rejoining = true;
        this.reconnect();
        setTimeout(() => { this._rejoining = false; }, 1500);
      }
      const existingPlayer = this.currentState?.player || {};
      const merged = {
        ...state,
        player: {
          ...existingPlayer,
          id: this.playerId,
          balance: myStanding ? myStanding.balance : (existingPlayer.balance ?? 100),
          rank: myStanding ? myStanding.rank : (existingPlayer.rank ?? 1),
          totalPlayers: (state.standings && state.standings.length) || state.playerCount || existingPlayer.totalPlayers || 1,
          // Reset submission state when moving to a new active question
          hasSubmitted: (existingPlayer.lastQId === state.question?.id) ? existingPlayer.hasSubmitted : false,
          submittedOption: (existingPlayer.lastQId === state.question?.id) ? existingPlayer.submittedOption : null,
          isCorrect: (existingPlayer.lastQId === state.question?.id) ? existingPlayer.isCorrect : false,
          isFirstCorrect: (existingPlayer.lastQId === state.question?.id) ? existingPlayer.isFirstCorrect : false,
          deltaXp: (existingPlayer.lastQId === state.question?.id) ? existingPlayer.deltaXp : 0,
          speedBonusXp: (existingPlayer.lastQId === state.question?.id) ? existingPlayer.speedBonusXp : 0,
          hasHint: (existingPlayer.lastQId === state.question?.id) ? existingPlayer.hasHint : false,
          hintText: (existingPlayer.lastQId === state.question?.id) ? existingPlayer.hintText : null
        }
      };
      this.handleStateUpdate(merged);
    });

    this.socket.on('host_ready', () => {
      if (this.playerToken && this.roomPin) {
        this.reconnect();
      }
    });

    this.socket.on('connect', () => {
      if (this.connectionDot) this.connectionDot.classList.remove('disconnected');
      if (this.connectionStatusLabel) {
        this.connectionStatusLabel.textContent = 'Connected';
        this.connectionStatusLabel.style.color = 'var(--accent-green)';
      }
      if (this.reconnectBanner) this.reconnectBanner.style.display = 'none';
      if (this.playerToken && this.roomPin) {
        this.reconnect();
      }
    });

    this.socket.on('disconnect', () => {
      if (this.connectionDot) this.connectionDot.classList.add('disconnected');
      if (this.connectionStatusLabel) {
        this.connectionStatusLabel.textContent = 'Offline';
        this.connectionStatusLabel.style.color = 'var(--accent-red)';
      }
      if (this.reconnectBanner && this.playerId) {
        this.reconnectBanner.style.display = 'block';
      }
    });
  }

  startLocalPractice(idx = 0) {
    const suite = window.PRACTICE_SUITE || [];
    if (suite.length === 0) return;
    this.isLocalPracticeMode = true;
    this.localPracticeIndex = Math.min(Math.max(0, idx), suite.length - 1);
    this.localPracticeSubmitted = null;
    this.localPracticeHintUnlocked = false;
    this.renderLocalPracticeState();
  }

  renderLocalPracticeState() {
    const suite = window.PRACTICE_SUITE || [];
    const q = suite[this.localPracticeIndex];
    if (!q) {
      this.exitPractice();
      return;
    }
    const isRevealed = Boolean(this.localPracticeSubmitted);
    const isCorrect = isRevealed && (this.localPracticeSubmitted === q.answer);
    const localState = {
      status: isRevealed ? 'practice_reveal' : 'practice_active',
      currentRound: 0,
      question: {
        ...q,
        practiceIndex: this.localPracticeIndex,
        totalPractice: suite.length
      },
      player: {
        id: this.playerId || 'p_local',
        balance: parseInt(this.headerXpCount?.textContent, 10) || 100,
        hasSubmitted: isRevealed,
        submittedOption: this.localPracticeSubmitted,
        isCorrect,
        deltaXp: 0,
        hasHint: this.localPracticeHintUnlocked,
        hintText: this.localPracticeHintUnlocked ? q.hint : null,
        result: isRevealed ? {
          isCorrect,
          submittedOption: this.localPracticeSubmitted,
          correctAnswer: q.answer,
          deltaXp: 0,
          balance: parseInt(this.headerXpCount?.textContent, 10) || 100,
          rank: 1,
          totalPlayers: 1,
          isUnscored: true
        } : null
      }
    };
    this.handleStateUpdate(localState);
  }

  nextPractice() {
    if (this.isLocalPracticeMode) {
      const suite = window.PRACTICE_SUITE || [];
      if (this.localPracticeIndex + 1 < suite.length) {
        this.startLocalPractice(this.localPracticeIndex + 1);
      } else {
        this.exitPractice();
      }
      return;
    }
    if (this.socket.authoritativeEngine) {
      this.socket.authoritativeEngine.nextPracticeQuestion();
      if (this.playerId) {
        const state = this.socket.authoritativeEngine.getPlayerState(this.playerId);
        this.handleStateUpdate(state);
      }
    } else {
      this.socket.emit('next_practice', {}, (res) => {
        if (res && res.state) this.handleStateUpdate(res.state);
      });
    }
  }

  exitPractice() {
    this.isLocalPracticeMode = false;
    this.localPracticeSubmitted = null;
    this.localPracticeHintUnlocked = false;
    if (this.socket.authoritativeEngine) {
      this.socket.authoritativeEngine.exitPractice();
      if (this.playerId) {
        const state = this.socket.authoritativeEngine.getPlayerState(this.playerId);
        this.handleStateUpdate(state);
        return;
      }
    }
    if (this.playerId) {
      this.showScreen(this.waitingScreen);
    } else {
      this.showScreen(this.lobbyScreen);
    }
  }

  checkExistingSession() {
    if (this.playerToken && this.roomPin) {
      this.pinInput.value = this.roomPin;
      this.nameInput.value = this.displayName;
      this.reconnect();
    }
  }

  joinGame(pin, displayName, isPracticeOnly = false) {
    this.joinBtn.disabled = true;
    this.joinBtn.textContent = 'Joining...';

    this.socket.emit('player_join', {
      pin,
      displayName,
      token: this.playerToken,
      isPracticeOnly
    }, (res) => {
      this.joinBtn.disabled = false;
      this.joinBtn.textContent = 'Join Game';

      if (!res.success) {
        alert(res.error || 'Failed to join game.');
        return;
      }

      this.playerToken = res.token;
      this.playerId = res.player.id;
      this.displayName = res.player.display_name;
      this.roomPin = pin;

      localStorage.setItem('bot_or_not_player_token', this.playerToken);
      localStorage.setItem('bot_or_not_player_id', this.playerId);
      localStorage.setItem('bot_or_not_display_name', this.displayName);
      localStorage.setItem('bot_or_not_room_pin', this.roomPin);

      this.updateHeaderXp(res.balance || 100);
      this.welcomePlayerName.textContent = `You’re in, ${this.displayName}!`;
      this.waitingXpBalance.textContent = res.balance || 100;
      this.waitingRoomPin.textContent = pin;

      this.handleStateUpdate(res.state);
    });
  }

  clearPlayerSession() {
    this.playerToken = null;
    this.playerId = null;
    this.roomPin = null;
    localStorage.removeItem('bot_or_not_player_token');
    localStorage.removeItem('bot_or_not_player_id');
    localStorage.removeItem('bot_or_not_display_name');
    localStorage.removeItem('bot_or_not_room_pin');
    if (this.playerXpBadge) this.playerXpBadge.style.display = 'none';
    if (this.pinInput) this.pinInput.value = '';
    this.showScreen(this.lobbyScreen);
  }

  reconnect() {
    if (!this.playerToken || !this.roomPin) return;
    this.socket.emit('player_join', {
      pin: this.roomPin,
      displayName: this.displayName,
      token: this.playerToken
    }, (res) => {
      if (res && res.success) {
        this.updateHeaderXp(res.balance);
        this.handleStateUpdate(res.state);
      } else if (res && !res.success && /pin/i.test(res.error || '')) {
        this.clearPlayerSession();
      }
    });
  }

  updateHeaderXp(balance) {
    if (this.playerXpBadge) this.playerXpBadge.style.display = 'flex';
    if (this.headerXpCount) this.headerXpCount.textContent = balance;
    if (this.lockedCurrentScore) this.lockedCurrentScore.textContent = balance;
    if (this.waitingXpBalance) this.waitingXpBalance.textContent = balance;
  }

  showScreen(screen) {
    if (this.playerAudioElement && !this.playerAudioElement.paused && screen !== this.questionScreen) {
      this.playerAudioElement.pause();
    }
    this.lobbyScreen.style.display = 'none';
    this.waitingScreen.style.display = 'none';
    this.questionScreen.style.display = 'none';
    this.standingsScreen.style.display = 'none';

    screen.style.display = 'block';
  }

  handleStateUpdate(state) {
    if (!state) return;
    if (state.sessionReset) {
      this.clearPlayerSession();
      return;
    }
    const status = state.status;
    const isPracticeStatus = (status === 'practice_active' || status === 'practice_reveal');

    // If running local sandbox practice and the Host starts a real round/countdown/standings, exit local practice immediately!
    if (this.isLocalPracticeMode && !isPracticeStatus && status !== 'lobby') {
      this.isLocalPracticeMode = false;
      this.localPracticeSubmitted = null;
      this.localPracticeHintUnlocked = false;
    }

    // Preserve local submission state when merging state_update
    if (state.question?.id) {
      if (state.player) {
        state.player.lastQId = state.question.id;
      }
    }
    if (state.currentRound) {
      this.lastRoundSeen = state.currentRound;
    }

    this.currentState = state;

    if (state.serverTime) {
      this.clockOffset = state.serverTime - Date.now();
    }

    if (state.player) {
      this.updateHeaderXp(state.player.balance);
    }

    // Auto-hide practice invitation when live game is running
    const isLiveGame = (status !== 'lobby' && !isPracticeStatus);
    if (isLiveGame) {
      if (this.waitingPracticeContainer) this.waitingPracticeContainer.style.display = 'none';
      if (this.lobbyPracticeContainer) this.lobbyPracticeContainer.style.display = 'none';
    } else {
      if (this.waitingPracticeContainer) this.waitingPracticeContainer.style.display = 'block';
      if (this.lobbyPracticeContainer) this.lobbyPracticeContainer.style.display = 'flex';
    }

    if (status === 'lobby') {
      if (this.playerId) {
        if (this.waitingStageIcon) this.waitingStageIcon.textContent = '👋';
        this.welcomePlayerName.textContent = `You’re in, ${this.displayName}!`;
        if (this.waitingStatusText) this.waitingStatusText.textContent = 'Waiting for the host to launch the round.';
        if (this.waitingCountdownHero) this.waitingCountdownHero.style.display = 'none';
        if (this.waitingBalanceBadge) this.waitingBalanceBadge.style.display = 'inline-flex';
        if (this.roundLoreCard) this.roundLoreCard.style.display = 'none';
        this.showScreen(this.waitingScreen);
      } else {
        this.showScreen(this.lobbyScreen);
      }
      return;
    }

    if (status === 'intro') {
      this.showScreen(this.waitingScreen);
      if (this.waitingStageIcon) this.waitingStageIcon.textContent = '📜';
      this.welcomePlayerName.textContent = '1950: The Imitation Game';
      if (this.waitingStatusText) this.waitingStatusText.textContent = 'Event launched! Follow the opening intro on the projector — Round 1 begins momentarily.';
      if (this.waitingCountdownHero) this.waitingCountdownHero.style.display = 'none';
      if (this.roundLoreCard) this.roundLoreCard.style.display = 'none';
      return;
    }

    if (status === 'round_intro' || status === 'countdown') {
      this.showScreen(this.waitingScreen);
      const isTB = Boolean(state.isTiebreaker || state.currentRound === 4);
      if (status === 'countdown') {
        if (this.waitingStageIcon) this.waitingStageIcon.textContent = '⏱️';
        this.welcomePlayerName.textContent = isTB ? '⚡ Tiebreaker Launching!' : `Round ${state.currentRound} · Get Ready!`;
        if (this.waitingStatusText) this.waitingStatusText.textContent = 'Question opening in...';
        if (this.waitingCountdownHero) {
          this.waitingCountdownHero.style.display = 'block';
          let c = 3;
          this.waitingCountdownHero.textContent = c;
          if (this._cdInterval) clearInterval(this._cdInterval);
          this._cdInterval = setInterval(() => {
            c--;
            if (c > 0 && this.waitingCountdownHero) {
              this.waitingCountdownHero.textContent = c;
            } else {
              clearInterval(this._cdInterval);
            }
          }, 900);
        }
      } else {
        if (this.waitingStageIcon) this.waitingStageIcon.textContent = isTB ? '⚡' : '🚀';
        this.welcomePlayerName.textContent = isTB
          ? `⚡ ${state.roundTitle || 'Sudden-Death Tiebreaker'}`
          : `Round ${state.currentRound}: ${state.roundTitle || ''}`;
        if (this.waitingStatusText) this.waitingStatusText.textContent = 'Round launched! Question 1 is about to start.';
        if (this.waitingCountdownHero) this.waitingCountdownHero.style.display = 'none';
      }

      // Display Inter-round Lore Backstory
      if (status === 'round_intro' && state.roundLore && this.roundLoreCard) {
        this.roundLoreCard.style.display = 'block';
        if (this.roundLoreTag) {
          this.roundLoreTag.textContent = isTB ? '⚡ TIEBREAKER (5 QUESTIONS · +50 SPEED BONUS)' : `ROUND ${state.currentRound}: ${state.roundTitle || ''}`;
        }
        if (this.roundLoreTitle) this.roundLoreTitle.textContent = state.roundSubtitle || 'Historical Context';
        if (this.roundLoreText) this.roundLoreText.textContent = state.roundLore;
      } else if (this.roundLoreCard) {
        this.roundLoreCard.style.display = 'none';
      }
      return;
    } else if (this.roundLoreCard) {
      this.roundLoreCard.style.display = 'none';
    }

    if (this._cdInterval) {
      clearInterval(this._cdInterval);
      this._cdInterval = null;
    }
    if (this.waitingCountdownHero) this.waitingCountdownHero.style.display = 'none';

    if (status === 'round_standings' || status === 'finished') {
      this.renderStandings(state.standings || [], state);
      this.showScreen(this.standingsScreen);
      return;
    }

    if (status === 'question_active' || status === 'audio_playback' || status === 'locked' || status === 'reveal' || isPracticeStatus) {
      this.renderQuestionScreen(state);
      this.showScreen(this.questionScreen);
      return;
    }
  }

  renderQuestionScreen(state) {
    const q = state.question;
    const player = state.player || {};
    const status = state.status;
    const isPractice = Boolean(q?.isPractice || status === 'practice_active' || status === 'practice_reveal');

    if (!q) return;

    // 1. Meta, Practice Top Bar & Timer
    if (this.practiceTopBar) {
      if (isPractice) {
        this.practiceTopBar.style.display = 'flex';
        const cur = (q.practiceIndex !== undefined ? q.practiceIndex : 0) + 1;
        const tot = q.totalPractice || 6;
        this.practiceStepIndicator.textContent = `PRACTICE QUESTION (${cur} of ${tot}) · UNSCORED`;
        this.questionTimer.style.display = 'none';
      } else {
        this.practiceTopBar.style.display = 'none';
        this.questionTimer.style.display = 'inline-block';
      }
    }

    const isTiebreaker = Boolean(state.isTiebreaker || state.currentRound === 4 || q?.isTiebreaker);
    if (isPractice) {
      this.questionCategory.textContent = q.title || 'PRACTICE QUESTION';
    } else if (isTiebreaker) {
      const qNum = state.questionNumber || (state.currentQuestionIndex + 1) || 1;
      const totQ = state.totalRoundQuestions || 5;
      this.questionCategory.textContent = `⚡ TIEBREAKER (${qNum} OF ${totQ}): ${q.title || ''}`;
    } else {
      this.questionCategory.textContent = `ROUND ${state.currentRound}: ${q.title || ''}`;
    }

    if (this.tiebreakerSpeedBadge) {
      if (!isPractice && isTiebreaker) {
        this.tiebreakerSpeedBadge.style.display = 'flex';
        const bonus = state.speedBonusXp || q.speedBonusXp || 50;
        if (this.tiebreakerSpeedBadgeText) {
          this.tiebreakerSpeedBadgeText.textContent = `TIEBREAKER · FIRST CORRECT ANSWER WINS +${bonus} BONUS XP (+${100 + bonus} XP TOTAL)`;
        }
      } else {
        this.tiebreakerSpeedBadge.style.display = 'none';
      }
    }
    this.questionPrompt.textContent = q.prompt || 'Your call: Human or AI?';

    if (!isPractice) {
      this.startCountdown(state.deadlineMs, state.isPaused, state.pausedRemainingMs);
    } else {
      if (this.timerInterval) clearInterval(this.timerInterval);
      this.questionTimer.textContent = 'Untimed';
    }

    // 2. Media rendering via gated backend route (or local public practice media)
    if (q.type === 'image' && q.mediaId) {
      this.mediaContainer.style.display = 'flex';
      this.audioListenBox.style.display = 'none';
      this.passagesContainer.style.display = 'none';

      const targetSrc = this.socket.getMediaUrl(q.mediaId, 'image', isPractice);
      this.questionImage.src = targetSrc;
      this.questionImage.onerror = () => {
        console.warn('Image load failed for:', targetSrc);
      };
    } else if (q.type === 'audio') {
      this.mediaContainer.style.display = 'none';
      this.audioListenBox.style.display = 'flex';
      this.passagesContainer.style.display = 'none';

      if (this.playerAudioSubject) {
        if (status === 'audio_playback') {
          this.playerAudioSubject.textContent = '🔊 Playing on stage speaker — voting opens next!';
        } else {
          this.playerAudioSubject.textContent = q.subject || 'Inspecting Audio Cadence & Voice';
        }
      }

      const audioSrc = this.socket.getMediaUrl(q.mediaId, 'audio', isPractice);
      if (this.playerAudioElement && this.playerAudioElement.dataset.currentMedia !== q.mediaId) {
        this.playerAudioElement.src = audioSrc;
        this.playerAudioElement.dataset.currentMedia = q.mediaId;
        this.playerAudioElement.currentTime = 0;
        if (this.audioProgressFill) this.audioProgressFill.style.width = '0%';
        if (this.audioTimeDisplay) this.audioTimeDisplay.textContent = '0:00 / 0:15';
        if (this.playerAudioPlayIcon) this.playerAudioPlayIcon.textContent = '▶';
        if (this.playerAudioPlayText) this.playerAudioPlayText.textContent = 'Play Audio';
        if (this.playerAudioPlayBtn) this.playerAudioPlayBtn.classList.remove('is-playing');
        if (this.audioWaveformVisualizer) this.audioWaveformVisualizer.classList.remove('is-playing');
      }
    } else if (q.type === 'text') {
      if (this.playerAudioElement && !this.playerAudioElement.paused) {
        this.playerAudioElement.pause();
      }
      this.mediaContainer.style.display = 'none';
      this.audioListenBox.style.display = 'none';
      this.passagesContainer.style.display = 'flex';
      this.passageAText.textContent = q.passage1 || q.passageA || '';
      this.passageBText.textContent = q.passage2 || q.passageB || '';
    } else {
      if (this.playerAudioElement && !this.playerAudioElement.paused) {
        this.playerAudioElement.pause();
      }
      this.mediaContainer.style.display = 'none';
      this.audioListenBox.style.display = 'none';
      this.passagesContainer.style.display = 'none';
    }

    // Stop audio on reveal
    if ((status === 'reveal' || status === 'practice_reveal') && this.playerAudioElement && !this.playerAudioElement.paused) {
      this.playerAudioElement.pause();
    }

    // 3. Hint Section (Disabled in Round 4 Speed Tiebreaker or during audio_playback/pause)
    if (((state.currentRound === 4 || isTiebreaker) && !isPractice) || status === 'audio_playback' || status === 'reveal' || status === 'practice_reveal') {
      this.hintSection.style.display = 'none';
    } else {
      this.hintSection.style.display = 'block';
      if (player.hasHint) {
        this.buyHintBtn.style.display = 'none';
        this.hintContentBox.style.display = 'block';
        this.hintTextDisplay.textContent = player.hintText || q.hint || 'Forensic clue unlocked.';
      } else {
        this.buyHintBtn.style.display = 'block';
        this.hintContentBox.style.display = 'none';
        if (isPractice) {
          this.buyHintBtn.textContent = '💡 View Practice Forensic Clue (Free)';
          this.buyHintBtn.disabled = false;
        } else {
          this.buyHintBtn.textContent = '🔍 Unlock Forensic Hint (−25 XP)';
          this.buyHintBtn.disabled = player.hasSubmitted || state.isPaused || (player.balance < 25);
        }
      }
    }

    // 4. Choices Grid (Equal visual treatment for Human and AI)
    this.choicesGrid.innerHTML = '';
    const options = q.options || ['Photographed', 'AI-generated'];
    const isLocked = player.hasSubmitted || status === 'audio_playback' || state.isPaused || status === 'locked' || status === 'reveal' || status === 'practice_reveal';

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = opt;

      if (player.submittedOption === opt) {
        btn.classList.add('selected');
      }

      if (isLocked) {
        btn.disabled = true;
      } else {
        btn.addEventListener('click', () => {
          if (window.soundFX) window.soundFX.playTap();
          this.submitAnswer(q.id, opt);
        });
      }

      this.choicesGrid.appendChild(btn);
    });

    // 5. Lock confirmation banner (Private until host reveal)
    if (player.hasSubmitted) {
      const isRevealedStatus = (status === 'reveal' || status === 'practice_reveal' || status === 'showdown_reveal');
      this.showLockConfirmation(player.submittedOption, {
        balance: player.balance,
        isUnscored: Boolean(isPractice || q?.isUnscored),
        revealedResult: isRevealedStatus ? player.result : null
      });
    } else {
      if (this.lockConfirmationBanner) {
        this.lockConfirmationBanner.style.display = 'none';
      }
    }

    // 6. Reveal card & Practice Navigation Flow
    if (status === 'reveal' || status === 'practice_reveal' || status === 'showdown_reveal') {
      this.revealResultCard.style.display = 'block';
      const res = player.result;

      if (res) {
        this.revealResultCard.className = `result-card ${res.isCorrect ? 'correct' : 'incorrect'}`;
        if (isPractice) {
          this.resultHeadline.textContent = res.isCorrect ? '🎉 Correct! (Practice · Unscored)' : 'Nice try! (Practice · Unscored)';
          this.resultHeadline.style.color = res.isCorrect ? 'var(--accent-green)' : 'var(--accent-gold)';
          this.resultStats.textContent = 'Practice never affects your competition XP balance.';
        } else if (res.speedBonusEarned) {
          const bonusVal = res.speedBonusXp || 50;
          this.resultHeadline.textContent = `⚡ FIRST CORRECT! +${res.deltaXp || (100 + bonusVal)} XP (+${bonusVal} Bonus!)`;
          this.resultHeadline.style.color = 'var(--accent-gold)';
          this.resultStats.textContent = `Balance: ${res.balance} XP · Rank: ${res.rank} of ${res.totalPlayers}`;
        } else {
          this.resultHeadline.textContent = res.isCorrect ? 'Correct! +100 XP' : 'Incorrect (0 XP)';
          this.resultHeadline.style.color = res.isCorrect ? 'var(--accent-green)' : 'var(--accent-red)';
          let statsLine = `Balance: ${res.balance} XP · Rank: ${res.rank} of ${res.totalPlayers}`;
          if (res.speedBonusWinner && res.speedBonusWinner.displayName) {
            statsLine += ` · ⚡ Speed Bonus (+${res.speedBonusWinner.bonusXp || 50} XP): ${res.speedBonusWinner.displayName}`;
          }
          this.resultStats.textContent = statsLine;
        }

        if (this.lastPlayedReveal !== (q.id + '_' + status)) {
          this.lastPlayedReveal = q.id + '_' + status;
          if (res.isCorrect) {
            if (window.soundFX) window.soundFX.playCorrect();
            if (window.confettiFX) window.confettiFX.launch();
          } else {
            if (window.soundFX) window.soundFX.playIncorrect();
          }
        }
      } else {
        this.revealResultCard.className = 'result-card';
        this.resultHeadline.textContent = `Correct: ${q.answer}`;
      }

      this.resultTellText.textContent = q.tell || 'Answer revealed.';
      this.resultProvenance.textContent = q.provenance ? `Provenance: ${q.provenance}` : '';

      // Practice Next / Finish Buttons
      if (this.practiceNavButtons) {
        if (isPractice) {
          this.practiceNavButtons.style.display = 'flex';
          const cur = (q.practiceIndex !== undefined ? q.practiceIndex : 0) + 1;
          const tot = q.totalPractice || 6;
          if (cur < tot) {
            this.nextPracticeBtn.style.display = 'block';
            this.nextPracticeBtn.textContent = `Next Practice Question → (Question ${cur + 1} of ${tot})`;
            this.finishPracticeBtn.style.display = 'block';
            this.finishPracticeBtn.textContent = '← Return to Main Game';
          } else {
            this.nextPracticeBtn.style.display = 'block';
            this.nextPracticeBtn.textContent = '✓ Finish Practice & Return to Main Game';
            this.finishPracticeBtn.style.display = 'none';
          }
        } else {
          this.practiceNavButtons.style.display = 'none';
        }
      }
    } else {
      this.revealResultCard.style.display = 'none';
      if (this.practiceNavButtons) {
        this.practiceNavButtons.style.display = 'none';
      }
    }
  }

  showHintConfirmation() {
    const parsed = parseInt(this.headerXpCount?.textContent, 10);
    const currentBalance = Number.isFinite(parsed) ? parsed : 100;
    const isPractice = this.currentState?.question?.isPractice;

    if (isPractice) {
      this.purchaseHint();
      return;
    }

    this.hintConfirmText.textContent = `Spend 25 XP on a hint? Your balance will change from ${currentBalance} XP to ${currentBalance - 25} XP.`;
    this.hintConfirmModal.classList.add('open');
  }

  purchaseHint() {
    const q = this.currentState?.question;
    if (!q) return;

    if (this.isLocalPracticeMode) {
      this.localPracticeHintUnlocked = true;
      if (window.soundFX) window.soundFX.playClue();
      this.renderLocalPracticeState();
      return;
    }

    const actionId = 'hint_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);

    this.socket.emit('player_buy_hint', {
      questionId: q.id,
      actionId
    }, (res) => {
      if (!res.success) {
        alert(res.error || 'Failed to purchase hint.');
        return;
      }

      if (res.balance !== undefined && !q.isPractice) {
        this.updateHeaderXp(res.balance);
      }

      if (this.currentState?.player) {
        if (res.balance !== undefined && !q.isPractice) {
          this.currentState.player.balance = res.balance;
        }
        this.currentState.player.hasHint = true;
        this.currentState.player.hintText = res.hintText || q.hint;
        this.currentState.player.lastQId = q.id;
      }

      this.buyHintBtn.style.display = 'none';
      this.hintContentBox.style.display = 'block';
      this.hintTextDisplay.textContent = res.hintText || q.hint || 'Forensic clue unlocked.';
      if (window.soundFX) window.soundFX.playClue();
    });
  }

  submitAnswer(questionId, chosenOption) {
    if (this.isLocalPracticeMode) {
      this.localPracticeSubmitted = chosenOption;
      if (window.soundFX) window.soundFX.playLock();
      this.renderLocalPracticeState();
      return;
    }

    const actionId = 'sub_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);

    this.socket.emit('player_submit', {
      questionId,
      chosenOption,
      actionId
    }, (res) => {
      if (!res.success) {
        alert(res.error || 'Failed to submit answer.');
        return;
      }

      if (this.currentState?.player) {
        this.currentState.player.hasSubmitted = true;
        this.currentState.player.submittedOption = chosenOption;
        this.currentState.player.lastQId = questionId;
        if (res.balance !== undefined) {
          this.currentState.player.balance = res.balance;
        }
      }

      if (res.balance !== undefined) {
        this.updateHeaderXp(res.balance);
      }

      // Display private locked confirmation without leaking correctness before official reveal
      this.showLockConfirmation(chosenOption, {
        balance: res.balance,
        isUnscored: Boolean(this.currentState?.question?.isPractice)
      });

      if (window.soundFX) {
        window.soundFX.playLock();
      }

      // Disable choice buttons and mark selected
      const buttons = this.choicesGrid.querySelectorAll('.choice-btn');
      buttons.forEach(b => {
        b.disabled = true;
        if (b.textContent === chosenOption) b.classList.add('selected');
      });
    });
  }

  showLockConfirmation(chosenOption, res) {
    if (!this.lockConfirmationBanner) return;
    this.lockConfirmationBanner.style.display = 'flex';
    if (this.lockedAnswerText) {
      this.lockedAnswerText.textContent = `Choice: ${chosenOption} (Locked in)`;
    }
    const parsedHeader = parseInt(this.headerXpCount?.textContent, 10);
    const currentScore = res?.balance !== undefined ? res.balance : (Number.isFinite(parsedHeader) ? parsedHeader : 100);
    if (this.lockedCurrentScore) {
      this.lockedCurrentScore.textContent = currentScore;
    }
    if (this.lockedScoreDelta) {
      this.lockedScoreDelta.style.background = '';
      this.lockedScoreDelta.style.color = '';
      this.lockedScoreDelta.style.borderColor = '';
      if (res?.isUnscored) {
        this.lockedScoreDelta.className = 'score-delta-pill';
        this.lockedScoreDelta.style.background = 'rgba(110, 231, 249, 0.15)';
        this.lockedScoreDelta.style.color = 'var(--accent-cyan)';
        this.lockedScoreDelta.style.borderColor = 'rgba(110, 231, 249, 0.3)';
        this.lockedScoreDelta.textContent = 'Practice · Unscored';
      } else if (res?.revealedResult) {
        if (res.revealedResult.isCorrect) {
          this.lockedScoreDelta.className = 'score-delta-pill correct';
          this.lockedScoreDelta.textContent = `+${res.revealedResult.deltaXp || 100} XP credited`;
        } else {
          this.lockedScoreDelta.className = 'score-delta-pill';
          this.lockedScoreDelta.style.color = 'var(--accent-red)';
          this.lockedScoreDelta.textContent = '0 XP (Incorrect)';
        }
      } else {
        this.lockedScoreDelta.className = 'score-delta-pill';
        this.lockedScoreDelta.textContent = 'Locked · Results awarded at host reveal';
      }
    }
  }

  startCountdown(deadlineMs, isPaused, pausedRemainingMs) {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    if (!deadlineMs && !isPaused) {
      this.questionTimer.textContent = '';
      return;
    }

    const updateTimer = () => {
      let remainingSec = 0;
      if (isPaused) {
        remainingSec = Math.ceil(pausedRemainingMs / 1000);
      } else {
        const remainingMs = deadlineMs - (Date.now() + this.clockOffset);
        remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
      }

      this.questionTimer.textContent = `${remainingSec}s`;

      if (remainingSec <= 5 && remainingSec > 0) {
        this.questionTimer.style.borderColor = 'var(--accent-red)';
        this.questionTimer.style.color = 'var(--accent-red)';
        this.questionTimer.classList.add('urgent');
        if (this.lastTickedSec !== remainingSec) {
          this.lastTickedSec = remainingSec;
          if (window.soundFX) window.soundFX.playTick();
        }
      } else {
        this.questionTimer.style.borderColor = 'var(--accent-gold)';
        this.questionTimer.style.color = 'var(--accent-gold)';
        this.questionTimer.classList.remove('urgent');
      }

      if (remainingSec === 0 && !isPaused) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
    };

    updateTimer();
    if (!isPaused) {
      this.timerInterval = setInterval(updateTimer, 500);
    }
  }

  renderStandings(standings, state = null) {
    const isFinal = Boolean(state?.status === 'finished' || state?.isFinalStandings);
    const roundNum = state?.currentRound || this.lastRoundSeen || 0;
    if (this.standingsTitle) {
      if (isFinal) {
        this.standingsTitle.textContent = roundNum === 4
          ? '⚡ Final Tiebreaker Podium 🏆'
          : '🏆 Final Championship Podium';
      } else if (roundNum > 0) {
        this.standingsTitle.textContent = `🏆 Round ${roundNum} Leaderboard`;
      } else {
        this.standingsTitle.textContent = '🏆 Live Leaderboard';
      }
    }
    if (this.standingsSubtitle) {
      this.standingsSubtitle.textContent = isFinal
        ? 'Final tournament rankings & winners'
        : `Standings after Round ${roundNum || ''} · Next round starting soon`;
    }
    if (this.myStandingBanner) {
      const me = standings.find(s => s.playerId === this.playerId);
      if (me) {
        this.myStandingBanner.style.display = 'block';
        this.myStandingBanner.textContent = `Your Position: #${me.rank} of ${standings.length} · ${me.balance} XP`;
      } else {
        this.myStandingBanner.style.display = 'none';
      }
    }

    this.standingsTableBody.innerHTML = '';
    standings.forEach(s => {
      const row = document.createElement('tr');
      if (s.playerId === this.playerId) {
        row.classList.add('highlight-me');
      }
      const medal = s.rank === 1 ? '🥇' : (s.rank === 2 ? '🥈' : (s.rank === 3 ? '🥉' : `#${s.rank}`));
      row.innerHTML = `
        <td class="rank-col">${medal}</td>
        <td>${s.displayName}${s.playerId === this.playerId ? ' (You)' : ''}</td>
        <td style="text-align: right; font-family: var(--font-mono); font-weight: 700;">${s.balance} XP</td>
      `;
      this.standingsTableBody.appendChild(row);
    });
  }
}

window.PlayerClient = PlayerClient;
