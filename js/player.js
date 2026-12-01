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

    this.welcomePlayerName = document.getElementById('welcomePlayerName');
    this.waitingXpBalance = document.getElementById('waitingXpBalance');
    this.waitingRoomPin = document.getElementById('waitingRoomPin');
    this.waitingPracticeBtn = document.getElementById('waitingPracticeBtn');
    this.waitingPracticeContainer = document.getElementById('waitingPracticeContainer');
    this.lobbyPracticeContainer = document.getElementById('lobbyPracticeContainer');

    this.roundLoreCard = document.getElementById('roundLoreCard');
    this.roundLoreTag = document.getElementById('roundLoreTag');
    this.roundLoreTitle = document.getElementById('roundLoreTitle');
    this.roundLoreText = document.getElementById('roundLoreText');

    this.creativeWritingContainer = document.getElementById('creativeWritingContainer');
    this.creativeWordCounter = document.getElementById('creativeWordCounter');
    this.creativePromptText = document.getElementById('creativePromptText');
    this.creativeResponseInput = document.getElementById('creativeResponseInput');
    this.submitCreativeResponseBtn = document.getElementById('submitCreativeResponseBtn');
    this.creativeSubmittedNotice = document.getElementById('creativeSubmittedNotice');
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
    this.showdownContainer = document.getElementById('showdownContainer');
    this.responseAText = document.getElementById('responseAText');
    this.responseBText = document.getElementById('responseBText');
    this.responseCText = document.getElementById('responseCText');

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

    this.standingsTableBody = document.getElementById('standingsTableBody');
    this.connectionDot = document.getElementById('connectionDot');
  }

  bindEvents() {
    this.joinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.joinGame(this.pinInput.value.trim(), this.nameInput.value.trim());
    });

    this.startPracticeBtn.addEventListener('click', () => {
      const pin = this.pinInput.value.trim() || '123456';
      const name = this.nameInput.value.trim() || 'Player';
      this.joinGame(pin, name, true);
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
        if (this.socket.authoritativeEngine) {
          this.socket.authoritativeEngine.launchPracticeQuestion(0);
        } else {
          this.socket.emit('player_join', { pin: this.roomPin || '123456', displayName: this.displayName, isPracticeOnly: true });
        }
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

    // Socket state update
    this.socket.on('player_state_update', (state) => {
      this.handleStateUpdate(state);
    });

    this.socket.on('connect', () => {
      this.connectionDot.classList.remove('disconnected');
      if (this.playerToken && this.roomPin) {
        this.reconnect();
      }
    });

    this.socket.on('disconnect', () => {
      this.connectionDot.classList.add('disconnected');
    });
  }

  nextPractice() {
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
    if (this.socket.authoritativeEngine) {
      this.socket.authoritativeEngine.exitPractice();
      if (this.playerId) {
        const state = this.socket.authoritativeEngine.getPlayerState(this.playerId);
        this.handleStateUpdate(state);
      }
    } else {
      this.socket.emit('exit_practice', {}, (res) => {
        if (res && res.state) this.handleStateUpdate(res.state);
      });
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
      }
    });
  }

  updateHeaderXp(balance) {
    if (this.playerXpBadge) this.playerXpBadge.style.display = 'flex';
    if (this.headerXpCount) this.headerXpCount.textContent = balance;
    if (this.lockedCurrentScore) this.lockedCurrentScore.textContent = balance;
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
    this.currentState = state;

    if (state.serverTime) {
      this.clockOffset = state.serverTime - Date.now();
    }

    if (state.player) {
      this.updateHeaderXp(state.player.balance);
    }

    const status = state.status;

    if (status === 'lobby' || status === 'intro') {
      if (this.playerId) {
        this.showScreen(this.waitingScreen);
      } else {
        this.showScreen(this.lobbyScreen);
      }
      return;
    }

    // Auto-hide practice invitation & eject local practice when live game is running
    const isLiveGame = (status !== 'lobby' && status !== 'practice_active' && status !== 'practice_reveal');
    if (isLiveGame) {
      if (this.waitingPracticeContainer) this.waitingPracticeContainer.style.display = 'none';
      if (this.lobbyPracticeContainer) this.lobbyPracticeContainer.style.display = 'none';
      if (this.isLocalPracticeMode) {
        this.isLocalPracticeMode = false;
      }
    } else {
      if (this.waitingPracticeContainer) this.waitingPracticeContainer.style.display = 'block';
      if (this.lobbyPracticeContainer) this.lobbyPracticeContainer.style.display = 'flex';
    }

    if (status === 'round_intro' || status === 'countdown') {
      this.showScreen(this.waitingScreen);
      this.welcomePlayerName.textContent = status === 'countdown' ? 'Get Ready...' : `Round ${state.currentRound}: ${state.roundTitle || ''}`;
      
      // Display Inter-round Lore Backstory
      if (status === 'round_intro' && state.roundLore && this.roundLoreCard) {
        this.roundLoreCard.style.display = 'block';
        if (this.roundLoreTag) this.roundLoreTag.textContent = `ROUND ${state.currentRound}: ${state.roundTitle || ''}`;
        if (this.roundLoreTitle) this.roundLoreTitle.textContent = state.roundSubtitle || 'Historical Context';
        if (this.roundLoreText) this.roundLoreText.textContent = state.roundLore;
      } else if (this.roundLoreCard) {
        this.roundLoreCard.style.display = 'none';
      }
      return;
    } else if (this.roundLoreCard) {
      this.roundLoreCard.style.display = 'none';
    }

    if (status === 'round_standings' || status === 'finished') {
      this.renderStandings(state.standings || []);
      this.showScreen(this.standingsScreen);
      return;
    }

    if (status === 'question_active' || status === 'audio_playback' || status === 'locked' || status === 'reveal' || status === 'practice_active' || status === 'practice_reveal' || status === 'showdown_voting' || status === 'showdown_reveal') {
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

    const isTiebreaker = Boolean(state.isTiebreaker || state.currentRound === 5 || q?.isTiebreaker);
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

    // 2. Media rendering with robust relative path and fallback
    if (q.type === 'image' && q.mediaId) {
      this.mediaContainer.style.display = 'flex';
      this.audioListenBox.style.display = 'none';
      this.passagesContainer.style.display = 'none';
      this.showdownContainer.style.display = 'none';
      
      const targetSrc = `./media/${q.mediaId}.png`;
      this.questionImage.src = targetSrc;
      this.questionImage.onerror = () => {
        console.warn('Image load failed for:', targetSrc);
        if (!this.questionImage.src.includes('practice_01')) {
          this.questionImage.src = './media/practice_01.png';
        }
      };
    } else if (q.type === 'audio') {
      this.mediaContainer.style.display = 'none';
      this.audioListenBox.style.display = 'flex';
      this.passagesContainer.style.display = 'none';
      this.showdownContainer.style.display = 'none';

      if (this.playerAudioSubject) {
        this.playerAudioSubject.textContent = q.subject || 'Inspecting Audio Cadence & Voice';
      }

      const audioSrc = `./media/${q.mediaId}.mp3`;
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
      this.showdownContainer.style.display = 'none';
      this.passageAText.textContent = q.passage1 || q.passageA || '';
      this.passageBText.textContent = q.passage2 || q.passageB || '';
    } else if (status === 'showdown_voting' || status === 'showdown_reveal' || (isPractice && q.type === 'showdown')) {
      if (this.playerAudioElement && !this.playerAudioElement.paused) {
        this.playerAudioElement.pause();
      }
      this.mediaContainer.style.display = 'none';
      this.audioListenBox.style.display = 'none';
      this.passagesContainer.style.display = 'none';
      this.showdownContainer.style.display = 'flex';
      const cards = q.showdownCards || state.showdownCards || {};
      this.responseAText.textContent = cards['Response A']?.text || '';
      this.responseBText.textContent = cards['Response B']?.text || '';
      this.responseCText.textContent = cards['Response C']?.text || '';
    } else {
      if (this.playerAudioElement && !this.playerAudioElement.paused) {
        this.playerAudioElement.pause();
      }
      this.mediaContainer.style.display = 'none';
      this.audioListenBox.style.display = 'none';
      this.passagesContainer.style.display = 'none';
      this.showdownContainer.style.display = 'none';
    }

    // Stop audio on reveal
    if ((status === 'reveal' || status === 'practice_reveal' || status === 'showdown_reveal') && this.playerAudioElement && !this.playerAudioElement.paused) {
      this.playerAudioElement.pause();
    }

    // Creative writing box for Round 4 live duel
    if (state.currentRound === 4 && (status === 'question_active' || status === 'locked')) {
      if (this.creativeWritingContainer) {
        this.creativeWritingContainer.style.display = 'block';
        if (q.prompt && this.creativePromptText) {
          this.creativePromptText.textContent = q.prompt;
        }
      }
    } else {
      if (this.creativeWritingContainer) {
        this.creativeWritingContainer.style.display = 'none';
      }
    }

    // 3. Hint Section (Disabled in Round 4 Showdown and Round 5 Speed Tiebreaker)
    if (((state.currentRound === 4 || state.currentRound === 5 || isTiebreaker) && !isPractice) || status === 'reveal' || status === 'practice_reveal') {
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
          this.buyHintBtn.disabled = player.hasSubmitted || (player.balance < 25);
        }
      }
    }

    // 4. Choices Grid (Equal visual treatment for Human and AI)
    this.choicesGrid.innerHTML = '';
    const options = q.options || ['Photographed', 'AI-generated'];
    const isLocked = player.hasSubmitted || status === 'locked' || status === 'reveal' || status === 'practice_reveal';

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

    // 5. Lock confirmation banner & Real-Time Score Feedback
    if (player.hasSubmitted) {
      this.showLockConfirmation(player.submittedOption, {
        balance: player.balance,
        isCorrect: player.isCorrect,
        isFirstCorrect: player.isFirstCorrect,
        speedBonusXp: player.speedBonusXp,
        deltaXp: player.deltaXp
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
        } else if (res.isUnscored || state.currentRound === 4) {
          this.resultHeadline.textContent = res.isCorrect ? '🎉 Spot on! (Fun Finale · Unscored)' : 'Thanks for playing! (Fun Finale · Unscored)';
          this.resultHeadline.style.color = 'var(--accent-cyan)';
          this.resultStats.textContent = `Tournament Balance: ${res.balance} XP · Rank: ${res.rank} of ${res.totalPlayers}`;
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
    const currentBalance = parseInt(this.headerXpCount.textContent, 10) || 100;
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

      this.buyHintBtn.style.display = 'none';
      this.hintContentBox.style.display = 'block';
      this.hintTextDisplay.textContent = res.hintText || q.hint || 'Forensic clue unlocked.';
      if (window.soundFX) window.soundFX.playClue();
    });
  }

  submitAnswer(questionId, chosenOption) {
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

      // Update score in header immediately with animation
      if (res.balance !== undefined) {
        this.updateHeaderXp(res.balance);
        if (this.playerXpBadge) {
          this.playerXpBadge.classList.add('score-pop');
          setTimeout(() => this.playerXpBadge.classList.remove('score-pop'), 600);
        }
      }

      // Display locked confirmation and credited score
      this.showLockConfirmation(chosenOption, res);

      // Sound and particle celebration
      if (window.soundFX) {
        if (res.isCorrect) {
          window.soundFX.playCorrect();
          if (window.confettiFX) window.confettiFX.launch();
        } else {
          window.soundFX.playLock();
        }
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
    const currentScore = res?.balance !== undefined ? res.balance : (parseInt(this.headerXpCount?.textContent, 10) || 100);
    if (this.lockedCurrentScore) {
      this.lockedCurrentScore.textContent = currentScore;
    }
    if (this.lockedScoreDelta) {
      this.lockedScoreDelta.style.background = '';
      this.lockedScoreDelta.style.color = '';
      this.lockedScoreDelta.style.borderColor = '';
      if (res?.isFirstCorrect) {
        this.lockedScoreDelta.textContent = `⚡ FIRST CORRECT! +${res.deltaXp || 150} XP (+${res.speedBonusXp || 50} Bonus!)`;
        this.lockedScoreDelta.className = 'score-delta-pill correct';
      } else if (res?.isCorrect) {
        this.lockedScoreDelta.textContent = `+${res.deltaXp || 100} XP credited!`;
        this.lockedScoreDelta.className = 'score-delta-pill correct';
      } else if (res?.isCorrect === false) {
        this.lockedScoreDelta.textContent = '+0 XP (Incorrect)';
        this.lockedScoreDelta.className = 'score-delta-pill incorrect';
      } else {
        this.lockedScoreDelta.textContent = 'Answer recorded';
        this.lockedScoreDelta.className = 'score-delta-pill';
      }
      if (res && (res.isUnscored || this.currentState?.isUnscored || this.currentState?.currentRound === 4)) {
        this.lockedScoreDelta.className = 'score-delta-pill';
        this.lockedScoreDelta.style.background = 'rgba(110, 231, 249, 0.15)';
        this.lockedScoreDelta.style.color = 'var(--accent-cyan)';
        this.lockedScoreDelta.style.borderColor = 'rgba(110, 231, 249, 0.3)';
        this.lockedScoreDelta.textContent = 'Unscored · Live Showdown for Fun';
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

  renderStandings(standings) {
    this.standingsTableBody.innerHTML = '';
    standings.forEach(s => {
      const row = document.createElement('tr');
      if (s.playerId === this.playerId) {
        row.classList.add('highlight-me');
      }
      row.innerHTML = `
        <td class="rank-col">${s.rank}</td>
        <td>${s.displayName}${s.playerId === this.playerId ? ' (You)' : ''}</td>
        <td style="text-align: right; font-family: var(--font-mono); font-weight: 700;">${s.balance} XP</td>
      `;
      this.standingsTableBody.appendChild(row);
    });
  }
}

window.PlayerClient = PlayerClient;
