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

    this.welcomePlayerName = document.getElementById('welcomePlayerName');
    this.waitingXpBalance = document.getElementById('waitingXpBalance');
    this.waitingRoomPin = document.getElementById('waitingRoomPin');
    this.waitingPracticeBtn = document.getElementById('waitingPracticeBtn');
    this.playerXpBadge = document.getElementById('playerXpBadge');
    this.headerXpCount = document.getElementById('headerXpCount');

    this.questionCategory = document.getElementById('questionCategory');
    this.questionTimer = document.getElementById('questionTimer');
    this.questionPrompt = document.getElementById('questionPrompt');
    this.mediaContainer = document.getElementById('mediaContainer');
    this.questionImage = document.getElementById('questionImage');
    this.audioListenBox = document.getElementById('audioListenBox');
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

    if (this.waitingPracticeBtn) {
      this.waitingPracticeBtn.addEventListener('click', () => {
        if (this.socket.authoritativeEngine) {
          this.socket.authoritativeEngine.launchPracticeQuestion();
        } else {
          this.socket.emit('player_join', { pin: this.roomPin || '123456', displayName: this.displayName, isPracticeOnly: true });
        }
      });
    }

    this.buyHintBtn.addEventListener('click', () => {
      this.showHintConfirmation();
    });

    this.cancelHintBtn.addEventListener('click', () => {
      this.hintConfirmModal.classList.remove('open');
    });

    this.confirmHintBtn.addEventListener('click', () => {
      this.hintConfirmModal.classList.remove('open');
      this.purchaseHint();
    });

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
    this.playerXpBadge.style.display = 'flex';
    this.headerXpCount.textContent = balance;
  }

  showScreen(screen) {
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

    if (status === 'round_intro' || status === 'countdown') {
      this.showScreen(this.waitingScreen);
      this.welcomePlayerName.textContent = status === 'countdown' ? 'Get Ready...' : `Round ${state.currentRound}`;
      return;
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

    if (!q) return;

    // 1. Meta & Timer
    this.questionCategory.textContent = q.isPractice ? 'PRACTICE QUESTION' : `ROUND ${state.currentRound}: ${q.title || ''}`;
    this.questionPrompt.textContent = q.prompt || 'Your call: Human or AI?';

    this.startCountdown(state.deadlineMs, state.isPaused, state.pausedRemainingMs);

    // 2. Media rendering (Zero-leak authenticated media endpoint)
    if (q.type === 'image' && q.mediaId) {
      this.mediaContainer.style.display = 'flex';
      this.audioListenBox.style.display = 'none';
      this.passagesContainer.style.display = 'none';
      this.showdownContainer.style.display = 'none';
      this.questionImage.src = `/api/media/${q.mediaId}`;
    } else if (q.type === 'audio') {
      this.mediaContainer.style.display = 'none';
      this.audioListenBox.style.display = 'flex';
      this.passagesContainer.style.display = 'none';
      this.showdownContainer.style.display = 'none';
    } else if (q.type === 'text') {
      this.mediaContainer.style.display = 'none';
      this.audioListenBox.style.display = 'none';
      this.passagesContainer.style.display = 'flex';
      this.showdownContainer.style.display = 'none';
      this.passageAText.textContent = q.passageA || '';
      this.passageBText.textContent = q.passageB || '';
    } else if (status === 'showdown_voting' || status === 'showdown_reveal') {
      this.mediaContainer.style.display = 'none';
      this.audioListenBox.style.display = 'none';
      this.passagesContainer.style.display = 'none';
      this.showdownContainer.style.display = 'flex';
      const cards = state.showdownCards || {};
      this.responseAText.textContent = cards['Response A']?.text || '';
      this.responseBText.textContent = cards['Response B']?.text || '';
      this.responseCText.textContent = cards['Response C']?.text || '';
    } else {
      this.mediaContainer.style.display = 'none';
      this.audioListenBox.style.display = 'none';
      this.passagesContainer.style.display = 'none';
      this.showdownContainer.style.display = 'none';
    }

    // 3. Hint Section
    if (state.currentRound === 4 || status === 'reveal' || status === 'practice_reveal') {
      this.hintSection.style.display = 'none';
    } else {
      this.hintSection.style.display = 'block';
      if (player.hasHint) {
        this.buyHintBtn.style.display = 'none';
        this.hintContentBox.style.display = 'block';
        this.hintTextDisplay.textContent = player.hintText || 'Forensic clue unlocked.';
      } else {
        this.buyHintBtn.style.display = 'block';
        this.hintContentBox.style.display = 'none';
        this.buyHintBtn.disabled = player.hasSubmitted || (player.balance < 25 && !q.isPractice);
      }
    }

    // 4. Choices Grid (Human and AI choices share exact same visual treatment)
    this.choicesGrid.innerHTML = '';
    const options = q.options || ['Photographed', 'AI-generated'];
    const isLocked = player.hasSubmitted || status === 'locked' || status === 'reveal' || status === 'practice_reveal' || status === 'audio_playback';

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
          this.submitAnswer(q.id, opt);
        });
      }

      this.choicesGrid.appendChild(btn);
    });

    // 5. Lock confirmation banner
    if (player.hasSubmitted) {
      this.lockConfirmationBanner.style.display = 'flex';
      this.lockedAnswerText.textContent = `Choice recorded: ${player.submittedOption}. Locked in!`;
    } else if (status === 'audio_playback') {
      this.lockConfirmationBanner.style.display = 'flex';
      this.lockedAnswerText.textContent = 'Listening to audio... Voting opens after playback.';
    } else {
      this.lockConfirmationBanner.style.display = 'none';
    }

    // 6. Reveal card
    if (status === 'reveal' || status === 'practice_reveal' || status === 'showdown_reveal') {
      this.revealResultCard.style.display = 'block';
      const res = player.result;

      if (res) {
        this.revealResultCard.className = `result-card ${res.isCorrect ? 'correct' : 'incorrect'}`;
        this.resultHeadline.textContent = res.isCorrect ? 'Correct! +100 XP' : 'Incorrect (0 XP)';
        this.resultHeadline.style.color = res.isCorrect ? 'var(--accent-green)' : 'var(--accent-red)';
        this.resultStats.textContent = `Balance: ${res.balance} XP · Rank: ${res.rank} of ${res.totalPlayers}`;
      } else {
        this.revealResultCard.className = 'result-card';
        this.resultHeadline.textContent = `Correct: ${q.answer}`;
      }

      this.resultTellText.textContent = q.tell || 'Answer revealed.';
      this.resultProvenance.textContent = q.provenance ? `Provenance: ${q.provenance}` : '';
    } else {
      this.revealResultCard.style.display = 'none';
    }
  }

  showHintConfirmation() {
    const currentBalance = parseInt(this.headerXpCount.textContent, 10) || 100;
    const isPractice = this.currentState?.question?.isPractice;

    if (isPractice) {
      this.hintConfirmText.textContent = 'This is an unscored practice question. The hint is free!';
    } else {
      this.hintConfirmText.textContent = `Spend 25 XP on a hint? Your balance will change from ${currentBalance} XP to ${currentBalance - 25} XP.`;
    }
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
      this.buyHintBtn.style.display = 'none';
      this.hintContentBox.style.display = 'block';
      this.hintTextDisplay.textContent = res.hintText || q.hint || 'Examine shadows and edges carefully.';
      if (res.balance !== undefined) {
        this.updateHeaderXp(res.balance);
      }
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
      this.lockConfirmationBanner.style.display = 'flex';
      this.lockedAnswerText.textContent = `Choice recorded: ${chosenOption}. Locked in!`;

      // Disable choice buttons
      const buttons = this.choicesGrid.querySelectorAll('.choice-btn');
      buttons.forEach(b => {
        b.disabled = true;
        if (b.textContent === chosenOption) b.classList.add('selected');
      });
    });
  }

  startCountdown(deadlineMs, isPaused, pausedRemainingMs) {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    if (!deadlineMs && !isPaused) {
      this.questionTimer.textContent = 'Listen';
      this.questionTimer.classList.remove('urgent');
      return;
    }

    const updateDisplay = () => {
      let remainingMs = 0;
      if (isPaused) {
        remainingMs = pausedRemainingMs || 0;
      } else {
        const now = Date.now() + this.clockOffset;
        remainingMs = Math.max(0, deadlineMs - now);
      }

      const seconds = Math.ceil(remainingMs / 1000);
      this.questionTimer.textContent = `${seconds}s`;

      if (seconds <= 5) {
        this.questionTimer.classList.add('urgent');
      } else {
        this.questionTimer.classList.remove('urgent');
      }

      if (remainingMs <= 0 && !isPaused) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
        this.questionTimer.textContent = '0s';
      }
    };

    updateDisplay();
    if (!isPaused) {
      this.timerInterval = setInterval(updateDisplay, 250);
    }
  }

  renderStandings(standings) {
    this.standingsTableBody.innerHTML = '';
    standings.forEach(item => {
      const tr = document.createElement('tr');
      const isMe = (item.playerId === this.playerId);
      if (isMe) tr.style.backgroundColor = 'rgba(255, 181, 71, 0.12)';

      tr.innerHTML = `
        <td class="rank-col">#${item.rank}</td>
        <td style="font-weight: ${isMe ? '700' : '500'};">${item.displayName}${isMe ? ' (You)' : ''}</td>
        <td style="text-align: right; font-family: var(--font-mono); font-weight: 700; color: var(--accent-gold);">${item.balance}</td>
      `;
      this.standingsTableBody.appendChild(tr);
    });
  }
}

window.PlayerClient = PlayerClient;
