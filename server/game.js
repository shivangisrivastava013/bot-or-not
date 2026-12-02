// server/game.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { query } = require('../database/db');
const scoring = require('./scoring');
const validation = require('./validation');
const { registerMedia } = require('./media');

const DEFAULT_PACK_PATH = path.join(__dirname, 'data', 'competition_pack.json');

function shuffleFisherYates(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

class GameManager {
  constructor(io) {
    this.io = io;
    this.session = null; // Active game session object
    this.activePack = null;
    this.connectedSockets = new Map(); // socketId -> { role, token, playerId }
    this.timerHandle = null;
    this.audioTimeoutHandle = null;
  }

  async initialize() {
    this.loadDefaultPack();
  }

  loadDefaultPack() {
    try {
      const raw = fs.readFileSync(DEFAULT_PACK_PATH, 'utf-8');
      const pack = JSON.parse(raw);
      const val = validation.validatePack(pack);
      if (!val.valid) {
        console.error('[GAME] Default pack validation errors:', val.errors);
      }
      this.activePack = pack;

      // Register all media in pack
      if (pack.practiceQuestion && pack.practiceQuestion.mediaId) {
        registerMedia({
          mediaId: pack.practiceQuestion.mediaId,
          filename: 'practice_01.png',
          type: 'image',
          origin: pack.practiceQuestion.answer,
          provenance: pack.practiceQuestion.provenance,
          transcript: pack.practiceQuestion.tell,
          isPublic: true
        });
      }

      pack.rounds.forEach(r => {
        if (r.questions) {
          r.questions.forEach(q => {
            if (q.mediaId) {
              registerMedia({
                mediaId: q.mediaId,
                filename: q.type === 'audio' ? `${q.mediaId}.mp3` : `${q.mediaId}.png`,
                type: q.type,
                origin: q.origin || (q.answer === 'Photographed' ? 'HUMAN' : 'AI'),
                provenance: q.provenance,
                creationPrompt: q.creationPrompt || null,
                transcript: q.tell,
                isPublic: false
              });
            }
          });
        }
      });
      console.log('[GAME] Default pack loaded and validated successfully.');
    } catch (err) {
      console.error('[GAME] Failed to load default pack:', err);
    }
  }

  /**
   * Creates a new game session with randomized questions and randomized A/B text mappings
   */
  async createSession(customPack = null) {
    const pack = customPack || this.activePack;
    if (!pack) throw new Error('No valid question pack available.');

    const sessionId = 'bot_' + Date.now().toString(36) + '_' + crypto.randomBytes(4).toString('hex');
    const pin = Math.floor(100000 + Math.random() * 900000).toString();

    // Prepare randomized rounds & questions (keep round order 1, 2, 3, 4; shuffle questions within rounds)
    const structuredRounds = [];
    const textMappings = {};

    pack.rounds.forEach(round => {
      const clonedRound = { ...round };
      if (round.questions) {
        // Keep Tiebreaker questions in curated order; Fisher-Yates shuffle questions within regular rounds 1-3
        const isTiebreakerRound = Boolean(round.isTiebreaker || round.roundNumber === 4);
        const clonedQuestions = round.questions.map(q => ({ ...q }));
        const roundQuestions = isTiebreakerRound
          ? clonedQuestions
          : shuffleFisherYates(clonedQuestions);

        // For round 2 (or tiebreaker text questions), preserve/randomize Passage 1 & Passage 2
        if (round.roundNumber === 2 || isTiebreakerRound) {
          roundQuestions.forEach(q => {
            if (q.type !== 'text') return;
            const humanIs1 = Math.random() < 0.5;
            const humanOrigIs1 = (q.humanAuthor === 'Passage 1' || q.humanAuthor === 'Passage A');
            const originalHuman = humanOrigIs1 ? q.passageA : q.passageB;
            const originalAI = humanOrigIs1 ? q.passageB : q.passageA;

            const passageA = humanIs1 ? originalHuman : originalAI;
            const passageB = humanIs1 ? originalAI : originalHuman;
            const answer = humanIs1 ? 'Passage 1' : 'Passage 2';

            textMappings[q.id] = {
              passageA,
              passageB,
              answer,
              tell: q.tell,
              hint: q.hint
            };

            q.passageA = passageA;
            q.passageB = passageB;
            q.answer = answer;
            q.options = ['Passage 1', 'Passage 2'];
          });
        }

        clonedRound.questions = roundQuestions;
      }
      structuredRounds.push(clonedRound);
    });

    const sessionObj = {
      id: sessionId,
      pin,
      status: 'lobby',
      currentRound: 0,
      currentQuestionIndex: 0,
      phase: 'lobby',
      deadlineMs: 0,
      packId: pack.id,
      packVersion: pack.version,
      packData: pack,
      structuredRounds,
      textMappings,
      showdownMappings: {},
      showdownWriters: new Map(), // writerId -> { name, text, submittedAt }
      isPaused: false,
      pausedRemainingMs: 0,
      audioReplayed: false,
      joiningClosed: false,
      revision: 1,
      createdAt: Date.now()
    };

    // Store in DB
    await query(
      `INSERT INTO game_sessions (id, pin, status, current_round, current_question_index, phase, deadline_ms, pack_id, pack_version, question_order, text_mappings, showdown_mappings)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        sessionId,
        pin,
        'lobby',
        0,
        0,
        'lobby',
        0,
        pack.id,
        pack.version,
        JSON.stringify(structuredRounds),
        JSON.stringify(textMappings),
        JSON.stringify({})
      ]
    );

    this.session = sessionObj;
    await this.broadcastState();
    return sessionObj;
  }

  /**
   * Persists current session state transitions to DB
   */
  async persistSessionState() {
    if (!this.session) return;
    try {
      await query(
        `UPDATE game_sessions
         SET status = $1, current_round = $2, current_question_index = $3, deadline_ms = $4,
             is_paused = $5, paused_remaining_ms = $6, audio_replayed = $7, joining_closed = $8,
             revision = $9, updated_at = CURRENT_TIMESTAMP
         WHERE id = $10`,
        [
          this.session.status,
          this.session.currentRound,
          this.session.currentQuestionIndex,
          this.session.deadlineMs || 0,
          Boolean(this.session.isPaused),
          this.session.pausedRemainingMs || 0,
          Boolean(this.session.audioReplayed),
          Boolean(this.session.joiningClosed),
          this.session.revision,
          this.session.id
        ]
      );
    } catch (err) {
      console.warn('[GAME] Failed to persist session state:', err.message);
    }
  }

  /**
   * Restores the latest persisted session after a host/server restart
   */
  async restoreLatestSession() {
    try {
      const res = await query('SELECT * FROM game_sessions ORDER BY created_at DESC LIMIT 1');
      if (!res.rows || res.rows.length === 0) return null;
      const row = res.rows[0];
      const structuredRounds = typeof row.question_order === 'string' ? JSON.parse(row.question_order) : (row.question_order || []);
      const textMappings = typeof row.text_mappings === 'string' ? JSON.parse(row.text_mappings) : (row.text_mappings || {});
      const showdownMappings = typeof row.showdown_mappings === 'string' ? JSON.parse(row.showdown_mappings) : (row.showdown_mappings || {});

      this.session = {
        id: row.id,
        pin: row.pin,
        status: row.status,
        currentRound: Number(row.current_round) || 0,
        currentQuestionIndex: Number(row.current_question_index) || 0,
        phase: row.phase || row.status,
        deadlineMs: Number(row.deadline_ms) || 0,
        packId: row.pack_id,
        packVersion: row.pack_version,
        packData: this.activePack,
        structuredRounds,
        textMappings,
        showdownMappings,
        showdownWriters: new Map(),
        isPaused: Boolean(row.is_paused),
        pausedRemainingMs: Number(row.paused_remaining_ms) || 0,
        audioReplayed: Boolean(row.audio_replayed),
        joiningClosed: Boolean(row.joining_closed),
        revision: Number(row.revision) || 1,
        createdAt: row.created_at
      };

      // Re-arm active countdown/question timer if interrupted mid-question
      if (this.session.status === 'question_active' && !this.session.isPaused && this.session.deadlineMs > 0) {
        const remaining = this.session.deadlineMs - Date.now();
        if (remaining > 0) {
          this.timerHandle = setTimeout(() => {
            this.lockSubmissions();
          }, remaining);
        } else {
          this.session.status = 'locked';
        }
      }

      console.log(`[GAME] Restored persisted session ${this.session.id} (PIN: ${this.session.pin}, status: ${this.session.status})`);
      return this.session;
    } catch (err) {
      console.warn('[GAME] Failed to restore session:', err.message);
      return null;
    }
  }

  /**
   * Gets current active question
   */
  getActiveQuestion() {
    if (!this.session) return null;
    const { status, currentRound, currentQuestionIndex, structuredRounds, packData } = this.session;

    if (status === 'practice_active' || status === 'practice_reveal') {
      return packData.practiceQuestion;
    }

    if (currentRound >= 1 && currentRound <= 4) {
      const round = structuredRounds[currentRound - 1];
      if (round && round.questions && round.questions[currentQuestionIndex]) {
        return round.questions[currentQuestionIndex];
      }
    }

    return null;
  }

  getActiveMediaId() {
    const q = this.getActiveQuestion();
    return q ? (q.mediaId || null) : null;
  }

  /**
   * Adds or reconnects player
   */
  async joinPlayer(pin, displayName, existingToken = null, isPracticeOnly = false) {
    if (!this.session || this.session.pin !== pin) {
      throw new Error('Invalid Game PIN.');
    }

    if (this.session.joiningClosed && !existingToken && !isPracticeOnly) {
      throw new Error('Joining for scored competition is closed. You may join as an unscored observer.');
    }

    const cleanName = (displayName || 'Player').trim().slice(0, 32);

    if (existingToken) {
      // Reconnect
      const res = await query('SELECT * FROM players WHERE session_id = $1 AND token = $2', [this.session.id, existingToken]);
      if (res.rows.length > 0) {
        const p = res.rows[0];
        const score = await scoring.getPlayerScore(this.session.id, p.id);
        return {
          player: p,
          token: p.token,
          balance: score.balance,
          reconnected: true
        };
      }
    }

    // New player
    const playerId = 'p_' + crypto.randomBytes(8).toString('hex');
    const token = 'tok_' + crypto.randomBytes(16).toString('hex');

    await query(
      'INSERT INTO players (id, session_id, token, display_name, connected, is_practice_only) VALUES ($1, $2, $3, $4, $5, $6)',
      [playerId, this.session.id, token, cleanName, true, isPracticeOnly]
    );

    // Initialize 100 XP starting balance
    const startingBalance = await scoring.initializePlayerLedger(this.session.id, playerId);

    this.broadcastState();

    return {
      player: { id: playerId, display_name: cleanName, is_practice_only: isPracticeOnly },
      token,
      balance: startingBalance,
      reconnected: false
    };
  }

  /**
   * State machine transitions
   */

  async advanceToIntro() {
    if (!this.session) return;
    this.session.status = 'intro';
    this.session.currentRound = 0;
    this.session.revision++;
    this.clearTimers();
    this.broadcastState();
  }

  async launchPracticeQuestion() {
    if (!this.session) return;
    this.session.status = 'practice_active';
    this.session.currentRound = 0;
    this.session.deadlineMs = Date.now() + 30000;
    this.session.isPaused = false;
    this.session.revision++;
    this.clearTimers();

    this.timerHandle = setTimeout(() => {
      this.lockSubmissions();
    }, 30000);

    this.broadcastState();
  }

  async revealPracticeQuestion() {
    if (!this.session) return;
    this.session.status = 'practice_reveal';
    this.session.revision++;
    this.clearTimers();
    this.broadcastState();
  }

  async startRoundIntro(roundNumber) {
    if (!this.session) return;
    this.session.status = 'round_intro';
    this.session.currentRound = roundNumber;
    this.session.currentQuestionIndex = 0;
    this.session.joiningClosed = true; // Scored joining closes once competition rounds begin
    this.session.revision++;
    this.clearTimers();
    this.broadcastState();
  }

  async startPreparationCountdown() {
    if (!this.session) return;
    this.session.status = 'countdown';
    this.session.deadlineMs = Date.now() + 3000;
    this.session.revision++;
    this.clearTimers();

    this.timerHandle = setTimeout(() => {
      this.launchCurrentQuestion();
    }, 3000);

    this.broadcastState();
  }

  async launchCurrentQuestion() {
    if (!this.session) return;
    const { currentRound, currentQuestionIndex, structuredRounds } = this.session;

    const round = structuredRounds[currentRound - 1];
    if (!round || !round.questions) return;
    const question = round.questions[currentQuestionIndex];
    if (!question) return;

    this.clearTimers();
    this.session.isPaused = false;
    this.session.audioReplayed = false;

    // Audio rounds begin in projector playback phase; voting opens once projector finishes clip (with 20s auto-open safety net)
    if (question.type === 'audio') {
      this.session.status = 'audio_playback';
      this.session.deadlineMs = 0;
      this.session.revision++;
      this.timerHandle = setTimeout(() => {
        if (this.session && this.session.status === 'audio_playback') {
          this.openAudioVotingPeriod();
        }
      }, 20000);
      this.broadcastState();
      return;
    }

    const durationSec = round.timeLimitSeconds || 30;
    this.session.status = 'question_active';
    this.session.deadlineMs = Date.now() + durationSec * 1000;
    this.session.revision++;

    this.timerHandle = setTimeout(() => {
      this.lockSubmissions();
    }, durationSec * 1000);

    this.broadcastState();
  }

  openAudioVotingPeriod() {
    if (!this.session || this.session.status !== 'audio_playback') return;
    if (this.session.isPaused && this.session.pausedRemainingMs > 0) {
      return this.resumeAfterAudioReplay();
    }
    const round = (this.session.currentRound >= 1 && this.session.currentRound <= 4)
      ? this.session.structuredRounds[this.session.currentRound - 1]
      : null;
    const votingSeconds = round?.timeLimitSeconds || 25;
    this.session.status = 'question_active';
    this.session.isPaused = false;
    this.session.deadlineMs = Date.now() + votingSeconds * 1000;
    this.session.revision++;
    this.clearTimers();

    this.timerHandle = setTimeout(() => {
      this.lockSubmissions();
    }, votingSeconds * 1000);

    this.broadcastState();
  }

  replayAudio() {
    if (!this.session || this.session.audioReplayed) return;
    this.session.audioReplayed = true;

    // Pause timer and preserve remaining time
    const now = Date.now();
    const remaining = Math.max(0, this.session.deadlineMs - now);
    this.clearTimers();

    this.session.status = 'audio_playback';
    this.session.isPaused = true;
    this.session.pausedRemainingMs = remaining;
    this.session.revision++;

    this.timerHandle = setTimeout(() => {
      if (this.session && this.session.status === 'audio_playback') {
        this.openAudioVotingPeriod();
      }
    }, 20000);

    this.broadcastState();
  }

  resumeAfterAudioReplay() {
    if (!this.session || !this.session.isPaused) return;
    const remaining = this.session.pausedRemainingMs || 15000;
    this.session.status = 'question_active';
    this.session.isPaused = false;
    this.session.deadlineMs = Date.now() + remaining;
    this.session.revision++;

    this.timerHandle = setTimeout(() => {
      this.lockSubmissions();
    }, remaining);

    this.broadcastState();
  }

  pauseTimer() {
    if (!this.session || this.session.isPaused || !this.session.deadlineMs) return;
    const remaining = Math.max(0, this.session.deadlineMs - Date.now());
    this.clearTimers();
    this.session.isPaused = true;
    this.session.pausedRemainingMs = remaining;
    this.session.revision++;
    this.broadcastState();
  }

  resumeTimer() {
    if (!this.session || !this.session.isPaused) return;
    const remaining = this.session.pausedRemainingMs || 5000;
    this.session.isPaused = false;
    this.session.deadlineMs = Date.now() + remaining;
    this.session.revision++;

    this.timerHandle = setTimeout(() => {
      this.lockSubmissions();
    }, remaining);

    this.broadcastState();
  }

  async lockSubmissions() {
    if (!this.session) return;
    this.clearTimers();
    this.session.status = 'locked';
    this.session.isPaused = false;
    this.session.revision++;
    this.broadcastState();
  }

  async revealAnswer() {
    if (!this.session) return;
    const q = this.getActiveQuestion();
    if (!q) return;

    this.clearTimers();
    this.session.status = 'reveal';
    this.session.revision++;

    const roundObj = (this.session.currentRound >= 1 && this.session.currentRound <= 4)
      ? this.session.structuredRounds[this.session.currentRound - 1]
      : null;
    const isTiebreaker = Boolean(roundObj?.isTiebreaker || this.session.currentRound === 4);

    // If it's a scored question, process points in ledger!
    if (!q.isPractice && !roundObj?.isUnscored) {
      await scoring.processQuestionReveal(this.session.id, q.id, {
        isTiebreaker,
        speedBonusXp: roundObj?.speedBonusXp || 50
      });
    }

    await this.broadcastState();
  }

  async showStandings() {
    if (!this.session) return;
    this.clearTimers();
    this.session.status = 'round_standings';
    this.session.revision++;
    await this.broadcastState();
  }

  async nextQuestion() {
    if (!this.session) return;
    const { currentRound, currentQuestionIndex, structuredRounds, status } = this.session;

    // Ensure points for the current scored question are credited before advancing even if Host skips manual Reveal
    if (status === 'question_active' || status === 'locked' || status === 'audio_playback') {
      const activeQ = this.getActiveQuestion();
      const activeRoundObj = (currentRound >= 1 && currentRound <= 4) ? structuredRounds[currentRound - 1] : null;
      if (activeQ && !activeQ.isPractice && !activeRoundObj?.isUnscored) {
        await scoring.processQuestionReveal(this.session.id, activeQ.id, {
          isTiebreaker: Boolean(activeRoundObj?.isTiebreaker || currentRound === 4),
          speedBonusXp: activeRoundObj?.speedBonusXp || 50
        });
      }
    }

    if (currentRound >= 1 && currentRound <= 4) {
      const round = structuredRounds[currentRound - 1];
      if (currentQuestionIndex + 1 < round.questions.length) {
        // Next question in current round
        this.session.currentQuestionIndex++;
        await this.startPreparationCountdown();
      } else {
        // End of round: show leaderboard after each round (and final podium after Round 4 tiebreaker)
        if (currentRound === 4 || round.isTiebreaker) {
          this.session.isFinalStandings = true;
          this.endGame();
        } else {
          this.session.status = 'round_standings';
          this.session.revision++;
          this.clearTimers();
          await this.broadcastState();
        }
      }
    } else {
      this.endGame();
    }
  }

  /**
   * Round 4 Showdown: Writing and Voting Phases
   */

  startShowdownWritingPhase() {
    if (!this.session) return;
    const writingSec = 120;
    this.session.status = 'showdown_writing';
    this.session.currentRound = 4;
    this.session.deadlineMs = Date.now() + writingSec * 1000;
    this.session.revision++;
    this.clearTimers();

    this.timerHandle = setTimeout(() => {
      this.lockShowdownWriting();
    }, writingSec * 1000);

    this.broadcastState();
  }

  submitShowdownText(writerId, writerName, text) {
    if (!this.session) return;
    this.session.showdownWriters.set(writerId, {
      writerId,
      name: writerName,
      text: text.trim().slice(0, 400),
      submittedAt: Date.now()
    });
    this.session.revision++;
    this.broadcastState();
  }

  lockShowdownWriting() {
    if (!this.session) return;
    this.clearTimers();
    this.session.status = 'showdown_writing_locked';
    this.session.revision++;
    this.broadcastState();
  }

  prepareShowdownVoting(writer1Text, writer2Text, aiText) {
    if (!this.session) return;

    // Collect 3 contenders: 2 human eboard writers + 1 AI
    const contenders = [
      { id: 'human_1', type: 'HUMAN', authorName: 'Eboard Writer 1', text: writer1Text },
      { id: 'human_2', type: 'HUMAN', authorName: 'Eboard Writer 2', text: writer2Text },
      { id: 'ai', type: 'AI', authorName: 'AI Model', text: aiText || this.session.structuredRounds[3].backupAiResponse }
    ];

    // Shuffle contenders to A, B, C
    const shuffled = [...contenders].sort(() => Math.random() - 0.5);
    const mappings = {
      'Response A': shuffled[0],
      'Response B': shuffled[1],
      'Response C': shuffled[2]
    };

    // Correct answer for "Which response was AI-generated?"
    let correctAnswer = 'Response A';
    for (const [key, val] of Object.entries(mappings)) {
      if (val.type === 'AI') {
        correctAnswer = key;
        break;
      }
    }

    this.session.showdownMappings = {
      options: ['Response A', 'Response B', 'Response C'],
      mappings,
      correctAnswer
    };

    // Start 60 second showdown voting
    const votingSec = 60;
    this.session.status = 'showdown_voting';
    this.session.deadlineMs = Date.now() + votingSec * 1000;
    this.session.revision++;
    this.clearTimers();

    this.timerHandle = setTimeout(() => {
      this.lockSubmissions();
    }, votingSec * 1000);

    this.broadcastState();
  }

  async revealShowdown() {
    if (!this.session || !this.session.showdownMappings) return;
    this.session.status = 'showdown_reveal';
    this.session.revision++;
    this.clearTimers();

    // Award +100 XP to players who correctly chose the AI response
    await scoring.processQuestionReveal(this.session.id, 'round_4_showdown');

    this.broadcastState();
  }

  endGame() {
    if (!this.session) return;
    this.session.status = 'finished';
    this.session.revision++;
    this.clearTimers();
    this.broadcastState();
  }

  clearTimers() {
    if (this.timerHandle) {
      clearTimeout(this.timerHandle);
      this.timerHandle = null;
    }
    if (this.audioTimeoutHandle) {
      clearTimeout(this.audioTimeoutHandle);
      this.audioTimeoutHandle = null;
    }
  }

  /**
   * Role-Scoped State Generation
   */

  async getAudienceSafeState() {
    if (!this.session) return { status: 'no_session' };
    const { status, pin, currentRound, currentQuestionIndex, deadlineMs, isPaused, pausedRemainingMs, revision, showdownMappings, structuredRounds } = this.session;
    const roundObj = (currentRound >= 1 && currentRound <= 4) ? structuredRounds[currentRound - 1] : null;
    const isTiebreaker = Boolean(roundObj?.isTiebreaker || currentRound === 4);
    const speedBonusXp = isTiebreaker ? (roundObj?.speedBonusXp || 50) : 0;
    const q = this.getActiveQuestion();

    // Calculate answer distribution during locked or reveal phase
    let distribution = null;
    if ((status === 'locked' || status === 'reveal' || status === 'showdown_reveal') && q) {
      const qId = q.id || 'round_4_showdown';
      const subs = await query('SELECT chosen_option FROM submissions WHERE session_id = $1 AND question_id = $2', [this.session.id, qId]);
      distribution = {};
      subs.rows.forEach(r => {
        distribution[r.chosen_option] = (distribution[r.chosen_option] || 0) + 1;
      });
    }

    let speedBonusWinner = null;
    if (isTiebreaker && status === 'reveal' && q) {
      speedBonusWinner = await scoring.getTiebreakerSpeedWinner(this.session.id, q.id, speedBonusXp);
    }

    // Safe question payload (strips answer and tell before reveal)
    let safeQuestion = null;
    if (q) {
      safeQuestion = {
        id: q.id || 'round_4_showdown',
        title: q.title || (q.subject ? `Subject: ${q.subject}` : `Question ${currentQuestionIndex + 1}`),
        type: q.type,
        prompt: q.prompt || (currentRound === 2 ? 'Which passage was written by a human?' : 'Which response was AI-generated?'),
        options: q.options || (currentRound === 2 ? ['Passage 1', 'Passage 2'] : (currentRound === 4 ? ['Response A', 'Response B', 'Response C'] : ['Photographed', 'AI-generated'])),
        passage1: q.passageA || null,
        passage2: q.passageB || null,
        passageA: q.passageA || null,
        passageB: q.passageB || null,
        mediaId: q.mediaId || null,
        isPractice: Boolean(q.isPractice),
        isTiebreaker,
        speedBonusXp
      };

      if (status === 'reveal' || status === 'practice_reveal') {
        safeQuestion.answer = q.answer;
        safeQuestion.tell = q.tell;
        safeQuestion.provenance = q.provenance;
        if (speedBonusWinner) {
          safeQuestion.speedBonusWinner = speedBonusWinner;
        }
      }
    }

    // Showdown cards
    let showdownCards = null;
    if (status === 'showdown_voting' || status === 'showdown_reveal' || status === 'locked') {
      if (showdownMappings && showdownMappings.mappings) {
        showdownCards = {};
        for (const [key, val] of Object.entries(showdownMappings.mappings)) {
          showdownCards[key] = {
            text: val.text,
            isRevealed: status === 'showdown_reveal' ? val.type : null,
            authorName: status === 'showdown_reveal' ? val.authorName : null
          };
        }
      }
    }

    const playersCountRes = await query('SELECT count(*) as count FROM players WHERE session_id = $1', [this.session.id]);
    const playerCount = parseInt(playersCountRes.rows[0].count, 10);

    const standings = (status === 'round_standings' || status === 'finished') ? await scoring.getSessionStandings(this.session.id) : null;

    return {
      status,
      pin,
      currentRound,
      currentQuestionIndex,
      roundTitle: roundObj?.title || null,
      roundSubtitle: roundObj?.subtitle || null,
      roundLore: roundObj?.historicalContext || null,
      isTiebreaker,
      speedBonusXp,
      speedBonusWinner,
      questionNumber: currentQuestionIndex + 1,
      totalRoundQuestions: roundObj?.questions?.length || 0,
      isFinalStandings: Boolean(this.session.isFinalStandings),
      deadlineMs,
      serverTime: Date.now(),
      isPaused,
      pausedRemainingMs,
      revision,
      playerCount,
      question: safeQuestion,
      distribution,
      showdownCards,
      standings: standings ? standings.slice(0, 10) : null
    };
  }

  async getPlayerState(playerId) {
    const audienceSafe = await this.getAudienceSafeState();
    if (!this.session) return audienceSafe;

    const score = await scoring.getPlayerScore(this.session.id, playerId);
    const standings = await scoring.getSessionStandings(this.session.id);
    const playerStanding = standings.find(s => s.playerId === playerId) || { rank: standings.length, balance: score.balance };

    const q = this.getActiveQuestion();
    const qId = q ? (q.id || 'round_4_showdown') : null;

    let hasSubmitted = false;
    let submittedOption = null;
    let hasHint = false;
    let hintText = null;

    if (qId) {
      const subRes = await query('SELECT chosen_option, is_correct FROM submissions WHERE session_id = $1 AND player_id = $2 AND question_id = $3', [this.session.id, playerId, qId]);
      if (subRes.rows.length > 0) {
        hasSubmitted = true;
        submittedOption = subRes.rows[0].chosen_option;
      }

      const hintRes = await query('SELECT id FROM hint_purchases WHERE session_id = $1 AND player_id = $2 AND question_id = $3', [this.session.id, playerId, qId]);
      if (hintRes.rows.length > 0) {
        hasHint = true;
        hintText = q.hint || null;
      }
    }

    let result = null;
    if ((audienceSafe.status === 'reveal' || audienceSafe.status === 'showdown_reveal') && qId) {
      const isCorrect = (submittedOption === (q.answer || this.session.showdownMappings?.correctAnswer));
      const bonusWinner = audienceSafe.speedBonusWinner;
      const speedBonusEarned = Boolean(audienceSafe.isTiebreaker && isCorrect && bonusWinner && bonusWinner.playerId === playerId);
      const earnedBonusXp = speedBonusEarned ? (audienceSafe.speedBonusXp || 50) : 0;
      result = {
        isCorrect,
        submittedOption,
        correctAnswer: q.answer || this.session.showdownMappings?.correctAnswer,
        deltaXp: isCorrect ? (100 + earnedBonusXp) : 0,
        speedBonusEarned,
        speedBonusXp: earnedBonusXp,
        speedBonusWinner: bonusWinner || null,
        balance: score.balance,
        rank: playerStanding.rank,
        totalPlayers: standings.length
      };
    }

    return {
      ...audienceSafe,
      player: {
        id: playerId,
        balance: score.balance,
        rank: playerStanding.rank,
        totalPlayers: standings.length,
        hasSubmitted,
        submittedOption,
        hasHint,
        hintText,
        result
      }
    };
  }

  async getHostState() {
    const audienceSafe = await this.getAudienceSafeState();
    if (!this.session) return audienceSafe;

    const q = this.getActiveQuestion();
    const standings = await scoring.getSessionStandings(this.session.id);
    const playersRes = await query('SELECT id, display_name, connected, is_practice_only FROM players WHERE session_id = $1', [this.session.id]);

    const auditRes = await query('SELECT actor, action, reason, created_at FROM audit_log WHERE session_id = $1 ORDER BY id DESC LIMIT 20', [this.session.id]);

    return {
      ...audienceSafe,
      isHost: true,
      activeQuestionAnswer: q ? q.answer : null,
      activeQuestionTell: q ? q.tell : null,
      activeQuestionProvenance: q ? q.provenance : null,
      standings,
      players: playersRes.rows,
      auditLog: auditRes.rows,
      showdownWriters: Array.from(this.session.showdownWriters.values())
    };
  }

  /**
   * Broadcasts synchronized state to all rooms
   */
  async broadcastState() {
    if (!this.session) return;

    await this.persistSessionState();

    // 1. Audience / Projector
    const audienceSafe = await this.getAudienceSafeState();
    this.io.to(`projector_${this.session.id}`).emit('state_update', audienceSafe);

    // 2. Host
    const hostState = await this.getHostState();
    this.io.to(`host_${this.session.id}`).emit('host_state_update', hostState);

    // 3. Individual Players
    for (const [socketId, info] of this.connectedSockets.entries()) {
      if (info.role === 'player' && info.playerId) {
        const playerState = await this.getPlayerState(info.playerId);
        this.io.to(socketId).emit('player_state_update', playerState);
      }
    }
  }
}

module.exports = GameManager;
