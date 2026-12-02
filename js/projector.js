// public/js/projector.js

document.addEventListener('DOMContentLoaded', async () => {
  const bus = new UniversalNetworkBus();

  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token') || 'proj_default';
  const pin = urlParams.get('pin') || '';

  // DOM Elements
  const stageLobby = document.getElementById('stageLobby');
  const stagePinDisplay = document.getElementById('stagePinDisplay');
  const stagePlayerCount = document.getElementById('stagePlayerCount');

  const stageIntroCard = document.getElementById('stageIntroCard');
  const stageCountdown = document.getElementById('stageCountdown');
  const stageRoundLore = document.getElementById('stageRoundLore');
  const stageLoreRoundTag = document.getElementById('stageLoreRoundTag');
  const stageLoreTitle = document.getElementById('stageLoreTitle');
  const stageLoreText = document.getElementById('stageLoreText');
  const countdownNumber = document.getElementById('countdownNumber');

  const stageQuestion = document.getElementById('stageQuestion');
  const stageCategory = document.getElementById('stageCategory');
  const stageTiebreakerBanner = document.getElementById('stageTiebreakerBanner');
  const stageTimer = document.getElementById('stageTimer');
  const stagePrompt = document.getElementById('stagePrompt');

  const stageImageContainer = document.getElementById('stageImageContainer');
  const stageImage = document.getElementById('stageImage');
  const stagePassages = document.getElementById('stagePassages');
  const stagePassageA = document.getElementById('stagePassageA');
  const stagePassageB = document.getElementById('stagePassageB');

  const stageAudioBox = document.getElementById('stageAudioBox');
  const stageAudioPhaseTitle = document.getElementById('stageAudioPhaseTitle');
  const stageAudioSubject = document.getElementById('stageAudioSubject');
  const stageWaveformContainer = document.getElementById('stageWaveformContainer');
  const stagePlayAudioFallbackBtn = document.getElementById('stagePlayAudioFallbackBtn');
  const stageAudioSubtext = document.getElementById('stageAudioSubtext');
  const roomAudioPlayer = document.getElementById('roomAudioPlayer');
  const enableAudioBtn = document.getElementById('enableAudioBtn');

  const stageDistributionBox = document.getElementById('stageDistributionBox');
  const stageDistributionChart = document.getElementById('stageDistributionChart');

  const stageVerdictBox = document.getElementById('stageVerdictBox');
  const stageVerdictText = document.getElementById('stageVerdictText');
  const stageSpeedBonusWinnerBadge = document.getElementById('stageSpeedBonusWinnerBadge');
  const stageSpeedBonusWinnerName = document.getElementById('stageSpeedBonusWinnerName');
  const stageTellText = document.getElementById('stageTellText');
  const stageProvenanceText = document.getElementById('stageProvenanceText');

  const stageLeaderboard = document.getElementById('stageLeaderboard');
  const stageLeaderboardRows = document.getElementById('stageLeaderboardRows');
  const stageConnectionStatus = document.getElementById('stageConnectionStatus');

  let audioUnlocked = false;
  let timerInterval = null;
  let clockOffset = 0;
  let lastRoundNumber = 0;
  let lastAudioPlayKey = '';

  stagePinDisplay.textContent = pin || '------';
  stageConnectionStatus.textContent = 'Connecting to session...';
  stageConnectionStatus.style.color = 'var(--accent-gold)';

  // Autoplay unlock
  enableAudioBtn.addEventListener('click', () => {
    audioUnlocked = true;
    enableAudioBtn.textContent = '🔊 Audio Enabled';
    enableAudioBtn.style.borderColor = 'var(--accent-green)';
    enableAudioBtn.style.color = 'var(--accent-green)';
    if (roomAudioPlayer && roomAudioPlayer.src && roomAudioPlayer.paused) {
      roomAudioPlayer.play().catch(() => {});
    }
  });

  if (stagePlayAudioFallbackBtn) {
    stagePlayAudioFallbackBtn.addEventListener('click', () => {
      audioUnlocked = true;
      stagePlayAudioFallbackBtn.style.display = 'none';
      if (roomAudioPlayer && roomAudioPlayer.src) {
        roomAudioPlayer.play().catch(() => {});
      }
    });
  }

  roomAudioPlayer.addEventListener('play', () => {
    if (stagePlayAudioFallbackBtn) stagePlayAudioFallbackBtn.style.display = 'none';
    if (stageWaveformContainer) stageWaveformContainer.classList.add('is-playing');
  });

  roomAudioPlayer.addEventListener('ended', () => {
    if (stageWaveformContainer) stageWaveformContainer.classList.remove('is-playing');
    bus.emit('projector_audio_finished', { pin: stagePinDisplay.textContent || pin });
  });

  roomAudioPlayer.addEventListener('error', () => {
    if (stageWaveformContainer) stageWaveformContainer.classList.remove('is-playing');
    if (stagePlayAudioFallbackBtn) stagePlayAudioFallbackBtn.style.display = 'inline-block';
  });

  function joinProjectorRoom() {
    bus.emit('projector_join', { token, pin }, (res) => {
      if (res && res.success && res.state) {
        stageConnectionStatus.textContent = 'Connected to room ' + (res.state.pin || pin);
        stageConnectionStatus.style.color = 'var(--accent-green)';
        handleStateUpdate(res.state);
      } else if (res && !res.success) {
        stageConnectionStatus.textContent = res.error || 'Waiting for Host...';
        stageConnectionStatus.style.color = 'var(--accent-red)';
      }
    });
  }

  bus.on('state_update', (state) => {
    handleStateUpdate(state);
  });

  bus.on('connect', () => {
    stageConnectionStatus.textContent = 'Connected to room ' + (stagePinDisplay.textContent !== '------' ? stagePinDisplay.textContent : (pin || ''));
    stageConnectionStatus.style.color = 'var(--accent-green)';
    joinProjectorRoom();
  });

  bus.on('disconnect', () => {
    stageConnectionStatus.textContent = 'Connecting to Host...';
    stageConnectionStatus.style.color = 'var(--accent-gold)';
  });

  await bus.init('projector');
  if (bus.mode === 'p2p' && pin) {
    await bus.setupClientP2P(pin);
  }
  if (bus.connected || bus.mode === 'p2p') {
    joinProjectorRoom();
  }

  function hideAllViews() {
    stageLobby.style.display = 'none';
    stageIntroCard.style.display = 'none';
    if (stageRoundLore) stageRoundLore.style.display = 'none';
    stageCountdown.style.display = 'none';
    stageQuestion.style.display = 'none';
    stageLeaderboard.style.display = 'none';
  }

  function handleStateUpdate(state) {
    if (!state || state.status === 'no_session') return;
    if (state.serverTime) clockOffset = state.serverTime - Date.now();
    if (state.currentRound) lastRoundNumber = state.currentRound;

    if (state.pin) stagePinDisplay.textContent = state.pin;
    stagePlayerCount.textContent = state.playerCount || 0;

    const status = state.status;

    if (status === 'lobby') {
      hideAllViews();
      stageLobby.style.display = 'block';
      return;
    }

    if (status === 'intro') {
      hideAllViews();
      stageIntroCard.style.display = 'block';
      return;
    }

    if (status === 'round_intro') {
      hideAllViews();
      if (stageRoundLore) {
        stageRoundLore.style.display = 'block';
        const isTB = Boolean(state.isTiebreaker || state.currentRound === 4);
        if (stageLoreRoundTag) {
          stageLoreRoundTag.textContent = isTB
            ? `⚡ TIEBREAKER ROUND: ${state.roundTitle || 'SUDDEN-DEATH TIEBREAKER'}`
            : `ROUND ${state.currentRound}: ${state.roundTitle || ''}`;
        }
        if (stageLoreTitle) stageLoreTitle.textContent = state.roundSubtitle || 'Historical Context';
        if (stageLoreText) stageLoreText.textContent = state.roundLore || '';
      }
      return;
    }

    if (status === 'countdown') {
      hideAllViews();
      stageCountdown.style.display = 'flex';
      runCountdownAnimation();
      return;
    }

    if (status === 'round_standings' || status === 'finished') {
      if (roomAudioPlayer && !roomAudioPlayer.paused) roomAudioPlayer.pause();
      hideAllViews();
      renderLeaderboard(state.standings || [], status === 'finished');
      stageLeaderboard.style.display = 'block';
      return;
    }

    if (status === 'question_active' || status === 'audio_playback' || status === 'locked' || status === 'reveal' || status === 'practice_active' || status === 'practice_reveal') {
      hideAllViews();
      renderQuestion(state);
      stageQuestion.style.display = 'block';
      return;
    }
  }

  function runCountdownAnimation() {
    let count = 3;
    countdownNumber.textContent = count;
    if (window.soundFX) window.soundFX.playTick();
    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        countdownNumber.textContent = count;
        if (window.soundFX) window.soundFX.playTick();
      } else {
        clearInterval(interval);
      }
    }, 900);
  }

  function renderQuestion(state) {
    const q = state.question;
    const status = state.status;
    if (!q) return;

    const isTiebreaker = Boolean(state.isTiebreaker || state.currentRound === 4 || q.isTiebreaker);
    if (q.isPractice) {
      stageCategory.textContent = 'PRACTICE QUESTION';
    } else if (isTiebreaker) {
      const qNum = state.questionNumber || (state.currentQuestionIndex + 1) || 1;
      const totQ = state.totalRoundQuestions || 5;
      stageCategory.textContent = `⚡ TIEBREAKER (${qNum} OF ${totQ}): ${q.title || ''}`;
    } else {
      stageCategory.textContent = `ROUND ${state.currentRound}: ${q.title || ''}`;
    }

    if (stageTiebreakerBanner) {
      stageTiebreakerBanner.style.display = (!q.isPractice && isTiebreaker) ? 'inline-block' : 'none';
      if (isTiebreaker) {
        const bonus = state.speedBonusXp || q.speedBonusXp || 50;
        stageTiebreakerBanner.textContent = `⚡ FIRST CORRECT = +${bonus} BONUS XP`;
      }
    }
    stagePrompt.textContent = q.prompt || 'Your call: Human or AI?';

    startCountdown(state.deadlineMs, state.isPaused, state.pausedRemainingMs);

    // Media
    if (q.type === 'image' && q.mediaId) {
      if (roomAudioPlayer && !roomAudioPlayer.paused) roomAudioPlayer.pause();
      stageImageContainer.style.display = 'flex';
      stagePassages.style.display = 'none';
      stageAudioBox.style.display = 'none';
      stageImage.src = bus.getMediaUrl(q.mediaId, 'image', Boolean(q.isPractice));
      stageImage.onerror = () => {
        console.warn('Projector image failed to load:', stageImage.src);
      };
    } else if (q.type === 'text') {
      if (roomAudioPlayer && !roomAudioPlayer.paused) roomAudioPlayer.pause();
      stageImageContainer.style.display = 'none';
      stagePassages.style.display = 'grid';
      stageAudioBox.style.display = 'none';
      stagePassageA.textContent = q.passage1 || q.passageA || '';
      stagePassageB.textContent = q.passage2 || q.passageB || '';
    } else if (q.type === 'audio') {
      stageImageContainer.style.display = 'none';
      stagePassages.style.display = 'none';
      stageAudioBox.style.display = 'flex';

      if (stageAudioSubject) {
        stageAudioSubject.textContent = q.subject || 'Inspecting Audio Cadence & Acoustic Provenance';
      }

      const targetSrc = bus.getMediaUrl(q.mediaId, 'audio', Boolean(q.isPractice));
      if (status === 'audio_playback') {
        if (stageAudioPhaseTitle) {
          stageAudioPhaseTitle.textContent = state.audioReplayed ? '🔄 Replaying Stage Audio Clip' : '🔊 Playing Audio Clip on Room Speakers';
        }
        if (stageAudioSubtext) {
          stageAudioSubtext.textContent = 'Listen closely on the room speaker — voting opens automatically when the clip finishes.';
        }

        const playKey = `${q.id}_${state.audioReplayed ? 'replay' : 'initial'}`;
        if (lastAudioPlayKey !== playKey && targetSrc) {
          lastAudioPlayKey = playKey;
          roomAudioPlayer.src = targetSrc;
          roomAudioPlayer.currentTime = 0;
          const playPromise = roomAudioPlayer.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
              if (stagePlayAudioFallbackBtn) stagePlayAudioFallbackBtn.style.display = 'inline-block';
              if (stageWaveformContainer) stageWaveformContainer.classList.remove('is-playing');
            });
          }
        }
      } else if (status === 'question_active') {
        if (stageAudioPhaseTitle) stageAudioPhaseTitle.textContent = '🗳️ Voting Open Now!';
        if (stageAudioSubtext) stageAudioSubtext.textContent = 'Submit your decision on your phone before the countdown ends.';
        if (stagePlayAudioFallbackBtn) stagePlayAudioFallbackBtn.style.display = 'none';
        if (stageWaveformContainer) stageWaveformContainer.classList.remove('is-playing');
      } else {
        if (stageAudioPhaseTitle) stageAudioPhaseTitle.textContent = '🔒 Submissions Locked';
        if (stagePlayAudioFallbackBtn) stagePlayAudioFallbackBtn.style.display = 'none';
        if (stageWaveformContainer) stageWaveformContainer.classList.remove('is-playing');
        if (roomAudioPlayer && !roomAudioPlayer.paused) roomAudioPlayer.pause();
      }
    }

    // Answer Distribution (Shown strictly after lock/reveal)
    if (status === 'locked' || status === 'reveal' || status === 'practice_reveal') {
      renderDistribution(state.distribution || {}, q.options || ['Photographed', 'AI-generated']);
      stageDistributionBox.style.display = 'block';
    } else {
      stageDistributionBox.style.display = 'none';
    }

    // Verdict Reveal
    if (status === 'reveal' || status === 'practice_reveal') {
      stageVerdictBox.style.display = 'block';
      stageVerdictText.textContent = q.answer || 'REVEALED';
      if (stageSpeedBonusWinnerBadge) {
        if (isTiebreaker && state.speedBonusWinner && state.speedBonusWinner.displayName) {
          stageSpeedBonusWinnerBadge.style.display = 'inline-block';
          if (stageSpeedBonusWinnerName) {
            stageSpeedBonusWinnerName.textContent = state.speedBonusWinner.displayName;
          }
        } else {
          stageSpeedBonusWinnerBadge.style.display = 'none';
        }
      }
      stageTellText.textContent = q.tell || '';
      stageProvenanceText.textContent = q.provenance ? `Provenance: ${q.provenance}` : '';

      if (stageQuestion.dataset.lastReveal !== (q.id + '_' + status)) {
        stageQuestion.dataset.lastReveal = q.id + '_' + status;
        if (window.soundFX) window.soundFX.playCorrect();
        if (window.confettiFX) window.confettiFX.launch();
      }
    } else {
      stageVerdictBox.style.display = 'none';
      if (status === 'question_active' || status === 'audio_playback' || status === 'practice_active') {
        stageQuestion.dataset.lastReveal = '';
      }
    }
  }

  function renderDistribution(dist, options) {
    stageDistributionChart.innerHTML = '';
    let totalVotes = 0;
    for (const count of Object.values(dist)) totalVotes += count;

    options.forEach(opt => {
      const count = dist[opt] || 0;
      const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;

      const row = document.createElement('div');
      row.className = 'dist-bar-row';
      row.innerHTML = `
        <div class="dist-label">${opt}</div>
        <div class="dist-track">
          <div class="dist-fill" style="width: ${pct}%;"></div>
        </div>
        <div class="dist-count">${pct}% <span style="font-size: 1.4vmin; color: var(--text-muted);">(${count})</span></div>
      `;
      stageDistributionChart.appendChild(row);
    });
  }

  function renderLeaderboard(standings, isFinal) {
    const titleEl = document.getElementById('stageLeaderboardTitle');
    if (titleEl) {
      if (isFinal && lastRoundNumber === 4) {
        titleEl.textContent = '⚡ Official Tiebreaker Championship Podium 🏆';
      } else if (isFinal) {
        titleEl.textContent = '🏆 Final Championship Podium';
      } else if (lastRoundNumber > 0) {
        titleEl.textContent = `🏆 Round ${lastRoundNumber} Leaderboard`;
      } else {
        titleEl.textContent = '🏆 Live Leaderboard';
      }
    }
    stageLeaderboardRows.innerHTML = '';

    const maxScore = standings[0]?.balance || 100;

    standings.slice(0, 10).forEach((item, idx) => {
      const pct = Math.max(10, Math.round((item.balance / maxScore) * 100));
      const row = document.createElement('div');
      row.className = 'passage-card';
      row.style.display = 'flex';
      row.style.alignItems = 'center';
      row.style.gap = '2vw';
      row.style.padding = '1.5vh 2vw';
      const medal = item.rank === 1 ? '🥇' : (item.rank === 2 ? '🥈' : (item.rank === 3 ? '🥉' : `#${item.rank}`));

      row.innerHTML = `
        <span style="font-family: var(--font-display); font-size: 2.8vmin; font-weight: 800; color: ${idx === 0 ? 'var(--accent-gold)' : 'var(--text-muted)'}; width: 70px;">${medal}</span>
        <span style="font-size: 2.4vmin; font-weight: 700; width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.displayName}</span>
        <div style="flex: 1; height: 3vh; background: var(--bg-surface-elevated); border-radius: var(--radius-pill); overflow: hidden;">
          <div style="height: 100%; width: ${pct}%; background: linear-gradient(90deg, var(--accent-gold), var(--accent-cyan)); border-radius: var(--radius-pill);"></div>
        </div>
        <span style="font-family: var(--font-display); font-size: 2.6vmin; font-weight: 800; color: var(--accent-gold);">${item.balance} XP</span>
      `;
      stageLeaderboardRows.appendChild(row);
    });
  }

  function startCountdown(deadlineMs, isPaused, pausedRemainingMs) {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    if (!deadlineMs && !isPaused) {
      stageTimer.textContent = 'Listen';
      stageTimer.classList.remove('urgent');
      return;
    }

    const updateDisplay = () => {
      let remainingMs = 0;
      if (isPaused) {
        remainingMs = pausedRemainingMs || 0;
      } else {
        const now = Date.now() + clockOffset;
        remainingMs = Math.max(0, deadlineMs - now);
      }

      const seconds = Math.ceil(remainingMs / 1000);
      stageTimer.textContent = `${seconds}s`;

      if (seconds <= 5 && seconds > 0) {
        stageTimer.classList.add('urgent');
      } else {
        stageTimer.classList.remove('urgent');
      }

      if (remainingMs <= 0 && !isPaused) {
        clearInterval(timerInterval);
        timerInterval = null;
        stageTimer.textContent = '0s';
      }
    };

    updateDisplay();
    if (!isPaused) {
      timerInterval = setInterval(updateDisplay, 250);
    }
  }
});
