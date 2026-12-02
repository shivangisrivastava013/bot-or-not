// public/js/client_engine.js
// Client-side Practice Suite & Strict Fallback State Machine
// NOTE: Competition questions, answers, tells, and credentials live strictly on the backend server.

const PRACTICE_SUITE = [
  {
    id: "practice_01",
    practiceRound: 1,
    title: "Practice 1 of 6 (Image / Reality Check)",
    type: "image",
    prompt: "Was this image photographed or generated using AI?",
    mediaId: "practice_01",
    options: ["Photographed", "AI-generated"],
    answer: "Photographed",
    hint: "Inspect the natural irregular tree branch silhouettes against the bright sky and stone masonry.",
    tell: "Photographed: Authentic outdoor campus photograph showing real winter branch structure, consistent window mullions, and true daylight shadows.",
    provenance: "Wikimedia Commons (CC-BY-SA) — completely separate from scored competition rounds.",
    isPractice: true
  },
  {
    id: "practice_02",
    practiceRound: 1,
    title: "Practice 2 of 6 (Image / Reality Check)",
    type: "image",
    prompt: "Was this image photographed or generated using AI?",
    mediaId: "practice_02",
    options: ["Photographed", "AI-generated"],
    answer: "AI-generated",
    hint: "Zoom in on the pastry fork sitting on the saucer right under the teacup handle.",
    tell: "AI-generated: The stainless steel pastry fork melts into distorted metallic loops beside the teacup, and background greenhouse panes warp slightly.",
    provenance: "AI-synthesized warm-up image — never used in scored competition.",
    isPractice: true
  },
  {
    id: "practice_03",
    practiceRound: 2,
    title: "Practice 3 of 6 (Writing / Between the Lines)",
    type: "text",
    prompt: "Which passage was written by a human?",
    brief: "Apologize for missing a team sync",
    passage1: "Hey team, so sorry I missed our sync earlier! My laptop blue-screened during an OS update. I already reviewed section 3 of our report and added comments. Let me know what else I can take on tonight!",
    passage2: "Dear team members, please accept my sincere apologies for my unanticipated absence from today's scheduled discussion. Regrettably, unforeseen technical difficulties impeded my connectivity. I look forward to diligently reviewing all disseminated materials.",
    options: ["Passage 1", "Passage 2"],
    answer: "Passage 1",
    hint: "Look for natural casual urgency and specific details versus generic formal padding.",
    tell: "Passage 1 is human: it has real conversational urgency and specific grounding (blue-screen, section 3 comments).",
    provenance: "Passage 1 by GWiCS volunteer; Passage 2 synthesized — separate from competition.",
    isPractice: true
  },
  {
    id: "practice_04",
    practiceRound: 2,
    title: "Practice 4 of 6 (Writing / Between the Lines)",
    type: "text",
    prompt: "Which passage was written by a human?",
    brief: "Describe walking across campus in the rain",
    passage1: "The rain descended upon our academic sanctuary like liquid diamonds, each crystalline droplet singing an ethereal hymn to the scholarly seekers of eternal wisdom.",
    passage2: "My cheap umbrella flipped inside out by the library steps, and my sneakers were completely soaked by the time I made it to the second floor. At least the coffee cart was still open.",
    options: ["Passage 1", "Passage 2"],
    answer: "Passage 2",
    hint: "Notice everyday physical friction versus grandiose metaphors.",
    tell: "Passage 2 is human: inside-out umbrella and wet sneakers are concrete lived experiences.",
    provenance: "Passage 2 by NJIT volunteer; Passage 1 synthesized — separate from competition.",
    isPractice: true
  },
  {
    id: "practice_05",
    practiceRound: 3,
    title: "Practice 5 of 6 (Audio / Sound Judgment)",
    type: "audio",
    prompt: "Is this a human recording or a synthetic voice?",
    mediaId: "practice_audio_01",
    options: ["Human recording", "AI-generated voice"],
    answer: "AI-generated voice",
    script: "Orientation warm-up track. Listen carefully to vocal texture, breathing cadence, and background room acoustics before locking in your practice choice.",
    hint: "Listen for sterile studio silence between words and uniform neural pitch transitions.",
    tell: "AI-generated voice: Synthesized neural voice with zero room reverberation or natural breath intake.",
    provenance: "Microsoft Azure Neural Voice (EmmaNeural) — separate practice track.",
    isPractice: true
  },
  {
    id: "practice_06",
    practiceRound: 3,
    title: "Practice 6 of 6 (Audio / Sound Judgment)",
    type: "audio",
    prompt: "Is this a human recording or a synthetic voice?",
    mediaId: "practice_audio_02",
    options: ["Human recording", "AI-generated voice"],
    answer: "Human recording",
    script: "Public-domain chapter narration reading.",
    hint: "Notice natural breathing cadence, room ambiance, and organic expressive phrasing.",
    tell: "Human recording: Authentic spoken narration with genuine vocal timber, natural breath pauses, and acoustic room floor.",
    provenance: "LibriVox Public Domain Archive — separate practice track.",
    isPractice: true
  }
];

function shuffleQuestionsFisherYates(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ClientScoringEngine = {
  ledger: [],
  submissions: new Map(), // Private until reveal
  hints: new Map(),

  async initializePlayer(sessionId, playerId) {
    const existing = this.ledger.find(l => l.sessionId === sessionId && l.playerId === playerId && l.reason === 'STARTING_BALANCE');
    if (existing) return 100;
    this.ledger.push({
      sessionId,
      playerId,
      deltaXp: 100,
      balanceAfter: 100,
      reason: 'STARTING_BALANCE',
      createdAt: Date.now()
    });
    return 100;
  },

  getPlayerScore(sessionId, playerId) {
    const userLedger = this.ledger.filter(l => l.sessionId === sessionId && l.playerId === playerId);
    if (userLedger.length === 0) return { balance: 0, history: [] };
    const last = userLedger[userLedger.length - 1];
    return { balance: last.balanceAfter, history: userLedger };
  },

  async purchaseHint(sessionId, playerId, questionId, actionId) {
    const key = sessionId + ':' + playerId + ':' + questionId;
    if (this.hints.has(key)) {
      const s = this.getPlayerScore(sessionId, playerId);
      return { success: true, alreadyPurchased: true, balance: s.balance };
    }
    if (this.submissions.has(key)) {
      return { success: false, reason: 'Hints cannot be purchased after an answer has been submitted.' };
    }

    const current = this.getPlayerScore(sessionId, playerId);
    if (current.balance < 25) {
      return { success: false, reason: 'Insufficient XP balance (25 XP required).' };
    }
    const newBalance = current.balance - 25;
    this.hints.set(key, { sessionId, playerId, questionId, cost: 25, refunded: false, actionId });
    this.ledger.push({
      sessionId,
      playerId,
      questionId,
      deltaXp: -25,
      balanceAfter: newBalance,
      reason: 'HINT_PURCHASE',
      actionId,
      createdAt: Date.now()
    });
    return { success: true, balance: newBalance };
  },

  /**
   * Stores submission privately WITHOUT releasing correctness or crediting points before official reveal.
   */
  async submitAnswer(sessionId, playerId, questionId, chosenOption, isCorrect, actionId) {
    const key = sessionId + ':' + playerId + ':' + questionId;
    const isPracticeQ = questionId.startsWith('practice_');
    if (!isPracticeQ && this.submissions.has(key)) {
      return { success: false, reason: 'One locked submission per question. Answer already recorded.' };
    }

    this.submissions.set(key, {
      sessionId,
      playerId,
      questionId,
      chosenOption,
      isCorrect: Boolean(isCorrect),
      isFirstCorrect: false,
      speedBonusXp: 0,
      submittedAt: Date.now(),
      actionId
    });

    const currentScore = this.getPlayerScore(sessionId, playerId);
    return {
      success: true,
      recorded: true,
      chosenOption,
      balance: currentScore.balance
    };
  },

  /**
   * Awards points and speed bonus strictly upon official reveal.
   */
  async processReveal(sessionId, questionId, isTiebreaker = false, speedBonusXp = 50) {
    const matching = [];
    for (const sub of this.submissions.values()) {
      if (sub.sessionId === sessionId && sub.questionId === questionId) {
        matching.push(sub);
      }
    }
    matching.sort((a, b) => (a.submittedAt || 0) - (b.submittedAt || 0));

    let firstCorrectSub = null;
    for (const sub of matching) {
      if (sub.isCorrect) {
        if (!firstCorrectSub) firstCorrectSub = sub;
        const alreadyAwarded = this.ledger.some(
          l => l.sessionId === sessionId && l.playerId === sub.playerId && l.questionId === questionId && l.reason === 'CORRECT_ANSWER'
        );
        if (!alreadyAwarded) {
          const s = this.getPlayerScore(sessionId, sub.playerId);
          this.ledger.push({
            sessionId,
            playerId: sub.playerId,
            questionId,
            deltaXp: 100,
            balanceAfter: s.balance + 100,
            reason: 'CORRECT_ANSWER',
            createdAt: Date.now()
          });
        }
      }
    }

    if (isTiebreaker && firstCorrectSub && speedBonusXp > 0) {
      firstCorrectSub.isFirstCorrect = true;
      firstCorrectSub.speedBonusXp = speedBonusXp;
      const bonusAwarded = this.ledger.some(
        l => l.sessionId === sessionId && l.questionId === questionId && l.reason === 'TIEBREAKER_SPEED_BONUS'
      );
      if (!bonusAwarded) {
        const s = this.getPlayerScore(sessionId, firstCorrectSub.playerId);
        this.ledger.push({
          sessionId,
          playerId: firstCorrectSub.playerId,
          questionId,
          deltaXp: speedBonusXp,
          balanceAfter: s.balance + speedBonusXp,
          reason: 'TIEBREAKER_SPEED_BONUS',
          createdAt: Date.now()
        });
      }
    }
  },

  async voidQuestion(sessionId, questionId) {
    for (const sub of this.submissions.values()) {
      if (sub.sessionId === sessionId && sub.questionId === questionId && sub.isCorrect) {
        const alreadyAwarded = this.ledger.some(
          l => l.sessionId === sessionId && l.playerId === sub.playerId && l.questionId === questionId && l.reason === 'CORRECT_ANSWER'
        );
        if (alreadyAwarded) {
          const s = this.getPlayerScore(sessionId, sub.playerId);
          this.ledger.push({
            sessionId,
            playerId: sub.playerId,
            questionId,
            deltaXp: -100,
            balanceAfter: s.balance - 100,
            reason: 'VOID_REVERSAL',
            createdAt: Date.now()
          });
        }
        if (sub.isFirstCorrect && sub.speedBonusXp > 0) {
          const s2 = this.getPlayerScore(sessionId, sub.playerId);
          this.ledger.push({
            sessionId,
            playerId: sub.playerId,
            questionId,
            deltaXp: -sub.speedBonusXp,
            balanceAfter: s2.balance - sub.speedBonusXp,
            reason: 'VOID_REVERSAL',
            createdAt: Date.now()
          });
        }
      }
    }
    for (const hint of this.hints.values()) {
      if (hint.sessionId === sessionId && hint.questionId === questionId && !hint.refunded) {
        hint.refunded = true;
        const s = this.getPlayerScore(sessionId, hint.playerId);
        this.ledger.push({
          sessionId,
          playerId: hint.playerId,
          questionId,
          deltaXp: 25,
          balanceAfter: s.balance + 25,
          reason: 'VOID_HINT_REFUND',
          createdAt: Date.now()
        });
      }
    }
    return { success: true };
  }
};

class ClientGameManager {
  constructor(bus) {
    this.bus = bus;
    this.pack = null; // Must be supplied privately by organizer/backend; never embedded in public client
    this.practiceSuite = PRACTICE_SUITE;
    this.practiceIndex = 0;
    this.session = null;
    this.players = new Map();
    this.timerHandle = null;
  }

  initSession(pin = '123456', customPack = null) {
    const pack = customPack || this.pack;
    this.pack = pack;

    // Shuffle complete question records once per session (keeping answer/media links intact)
    const structuredRounds = [];
    if (pack && Array.isArray(pack.rounds)) {
      pack.rounds.forEach(r => {
        const clonedRound = { ...r };
        if (Array.isArray(r.questions)) {
          const isTiebreaker = Boolean(r.isTiebreaker || r.roundNumber === 4);
          const clonedQs = r.questions.map(q => ({ ...q }));
          const roundQuestions = isTiebreaker ? clonedQs : shuffleQuestionsFisherYates(clonedQs);

          if (r.roundNumber === 2 || isTiebreaker) {
            roundQuestions.forEach(q => {
              if (q.type !== 'text') return;
              const humanIs1 = Math.random() < 0.5;
              const humanOrigIs1 = (q.humanAuthor === 'Passage 1' || q.humanAuthor === 'Passage A');
              const originalHuman = humanOrigIs1 ? (q.passageA || q.passage1) : (q.passageB || q.passage2);
              const originalAI = humanOrigIs1 ? (q.passageB || q.passage2) : (q.passageA || q.passage1);
              q.passageA = humanIs1 ? originalHuman : originalAI;
              q.passageB = humanIs1 ? originalAI : originalHuman;
              q.passage1 = q.passageA;
              q.passage2 = q.passageB;
              q.answer = humanIs1 ? 'Passage 1' : 'Passage 2';
              q.options = ['Passage 1', 'Passage 2'];
            });
          }
          clonedRound.questions = roundQuestions;
        }
        structuredRounds.push(clonedRound);
      });
    }

    this.session = {
      id: 'session_' + pin + '_' + Date.now().toString(36),
      pin,
      status: 'lobby',
      currentRound: 0,
      currentQuestionIndex: 0,
      deadlineMs: 0,
      isPaused: false,
      pausedRemainingMs: 0,
      audioReplayed: false,
      revision: 1,
      structuredRounds,
      practiceQuestion: this.practiceSuite[0],
      isFinalStandings: false
    };

    if (this.bus) {
      this.bus.setupHostP2P(pin, this);
    }
    this.persistLocalSession();
  }

  persistLocalSession() {
    if (typeof sessionStorage === 'undefined' || !this.session) return;
    try {
      const payload = {
        session: this.session,
        players: Array.from(this.players.entries()),
        ledger: ClientScoringEngine.ledger,
        submissions: Array.from(ClientScoringEngine.submissions.entries()),
        hints: Array.from(ClientScoringEngine.hints.entries())
      };
      sessionStorage.setItem('bot_or_not_host_session_state', JSON.stringify(payload));
    } catch {}
  }

  restoreLocalSession() {
    if (typeof sessionStorage === 'undefined') return false;
    try {
      const raw = sessionStorage.getItem('bot_or_not_host_session_state');
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.session) return false;
      this.session = parsed.session;
      this.players = new Map(parsed.players || []);
      ClientScoringEngine.ledger = parsed.ledger || [];
      ClientScoringEngine.submissions = new Map(parsed.submissions || []);
      ClientScoringEngine.hints = new Map(parsed.hints || []);
      if (this.bus) {
        this.bus.setupHostP2P(this.session.pin, this);
      }
      return true;
    } catch {
      return false;
    }
  }

  getActiveQuestion() {
    if (!this.session) return null;
    const { status, currentRound, currentQuestionIndex, structuredRounds } = this.session;
    if (status === 'practice_active' || status === 'practice_reveal') {
      return this.practiceSuite[this.practiceIndex] || this.practiceSuite[0];
    }
    if (currentRound >= 1 && currentRound <= 4) {
      return structuredRounds[currentRound - 1]?.questions?.[currentQuestionIndex] || null;
    }
    return null;
  }

  async joinPlayer(pin, displayName, existingToken) {
    if (!this.session || this.session.pin !== pin) {
      throw new Error('Invalid Game PIN (' + pin + ').');
    }
    if (existingToken) {
      for (const p of this.players.values()) {
        if (p.token === existingToken) {
          const score = ClientScoringEngine.getPlayerScore(this.session.id, p.id);
          return { player: p, token: p.token, balance: score.balance, reconnected: true };
        }
      }
    }
    const playerId = 'p_' + Math.random().toString(36).slice(2, 9);
    const token = 'tok_' + Math.random().toString(36).slice(2, 12);
    const p = { id: playerId, display_name: (displayName || 'Player').trim().slice(0, 24), token };
    this.players.set(playerId, p);
    await ClientScoringEngine.initializePlayer(this.session.id, playerId);
    this.broadcastState();
    return { player: p, token, balance: 100, reconnected: false };
  }

  advanceToIntro() {
    if (!this.session) return;
    this.session.status = 'intro';
    this.session.currentRound = 0;
    this.session.revision++;
    this.broadcastState();
  }

  launchPracticeQuestion(idx = 0) {
    if (!this.session) this.initSession();
    this.practiceIndex = Math.min(Math.max(0, idx), this.practiceSuite.length - 1);
    const q = this.practiceSuite[this.practiceIndex];
    if (q) {
      for (const pId of this.players.keys()) {
        ClientScoringEngine.submissions.delete(this.session.id + ':' + pId + ':' + q.id);
        ClientScoringEngine.hints.delete(this.session.id + ':' + pId + ':' + q.id);
      }
      ClientScoringEngine.submissions.delete(this.session.id + ':p_local:' + q.id);
      ClientScoringEngine.hints.delete(this.session.id + ':p_local:' + q.id);
    }
    this.session.status = 'practice_active';
    this.session.currentRound = 0;
    this.session.deadlineMs = Date.now() + 30000;
    this.session.revision++;
    this.broadcastState();
  }

  nextPracticeQuestion() {
    if (this.practiceIndex + 1 < this.practiceSuite.length) {
      this.practiceIndex++;
      this.launchPracticeQuestion(this.practiceIndex);
    } else {
      this.exitPractice();
    }
  }

  exitPractice() {
    if (!this.session) return;
    this.session.status = 'lobby';
    this.session.revision++;
    this.broadcastState();
  }

  revealPracticeQuestion() {
    if (!this.session) return;
    this.session.status = 'practice_reveal';
    this.session.revision++;
    this.broadcastState();
  }

  startQuickGame() {
    if (!this.session) return;
    this.session.status = 'countdown';
    this.session.currentRound = 1;
    this.session.currentQuestionIndex = 0;
    this.session.deadlineMs = Date.now() + 3000;
    this.session.revision++;
    this.broadcastState();
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.timerHandle = setTimeout(() => this.launchCurrentQuestion(), 3000);
  }

  startRoundIntro(roundNum) {
    if (!this.session) return;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.session.status = 'round_intro';
    this.session.currentRound = roundNum;
    this.session.currentQuestionIndex = 0;
    this.session.revision++;
    this.broadcastState();
  }

  startPreparationCountdown() {
    if (!this.session) return;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.session.status = 'countdown';
    this.session.deadlineMs = Date.now() + 3000;
    this.session.revision++;
    this.broadcastState();
    this.timerHandle = setTimeout(() => this.launchCurrentQuestion(), 3000);
  }

  launchCurrentQuestion() {
    const q = this.getActiveQuestion();
    if (!q) return;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.session.isPaused = false;
    this.session.audioReplayed = false;

    if (q.type === 'audio') {
      this.session.status = 'audio_playback';
      this.session.deadlineMs = 0;
      this.session.revision++;
      this.broadcastState();
      return;
    }

    const sec = this.session.structuredRounds[this.session.currentRound - 1]?.timeLimitSeconds || 30;
    this.session.status = 'question_active';
    this.session.deadlineMs = Date.now() + sec * 1000;
    this.session.revision++;
    this.timerHandle = setTimeout(() => this.lockSubmissions(), sec * 1000);
    this.broadcastState();
  }

  openAudioVotingPeriod() {
    if (!this.session || this.session.status !== 'audio_playback') return;
    if (this.session.isPaused && this.session.pausedRemainingMs > 0) {
      return this.resumeAfterAudioReplay();
    }
    const sec = this.session.structuredRounds[this.session.currentRound - 1]?.timeLimitSeconds || 25;
    this.session.status = 'question_active';
    this.session.isPaused = false;
    this.session.deadlineMs = Date.now() + sec * 1000;
    this.session.revision++;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.timerHandle = setTimeout(() => this.lockSubmissions(), sec * 1000);
    this.broadcastState();
  }

  replayAudio() {
    if (!this.session || this.session.audioReplayed) return;
    this.session.audioReplayed = true;
    const remaining = this.session.deadlineMs ? Math.max(0, this.session.deadlineMs - Date.now()) : 20000;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.session.status = 'audio_playback';
    this.session.isPaused = true;
    this.session.pausedRemainingMs = remaining;
    this.session.revision++;
    this.broadcastState();
  }

  resumeAfterAudioReplay() {
    if (!this.session || !this.session.isPaused) return;
    const remaining = this.session.pausedRemainingMs || 15000;
    this.session.status = 'question_active';
    this.session.isPaused = false;
    this.session.deadlineMs = Date.now() + remaining;
    this.session.revision++;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.timerHandle = setTimeout(() => this.lockSubmissions(), remaining);
    this.broadcastState();
  }

  pauseTimer() {
    if (!this.session || this.session.isPaused || !this.session.deadlineMs) return;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.session.isPaused = true;
    this.session.pausedRemainingMs = Math.max(0, this.session.deadlineMs - Date.now());
    this.session.revision++;
    this.broadcastState();
  }

  resumeTimer() {
    if (!this.session || !this.session.isPaused) return;
    const remaining = this.session.pausedRemainingMs || 5000;
    this.session.isPaused = false;
    this.session.deadlineMs = Date.now() + remaining;
    this.session.revision++;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.timerHandle = setTimeout(() => this.lockSubmissions(), remaining);
    this.broadcastState();
  }

  lockSubmissions() {
    if (!this.session) return;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.session.status = 'locked';
    this.session.isPaused = false;
    this.session.revision++;
    this.broadcastState();
  }

  async revealAnswer() {
    if (!this.session) return;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    const q = this.getActiveQuestion();
    const roundObj = (this.session.currentRound >= 1 && this.session.currentRound <= 4)
      ? this.session.structuredRounds[this.session.currentRound - 1]
      : null;
    const isTiebreaker = Boolean(roundObj?.isTiebreaker || this.session.currentRound === 4);

    this.session.status = 'reveal';
    this.session.revision++;
    if (q && !q.isPractice && !roundObj?.isUnscored) {
      await ClientScoringEngine.processReveal(
        this.session.id,
        q.id,
        isTiebreaker,
        roundObj?.speedBonusXp || 50
      );
    }
    this.broadcastState();
  }

  showStandings() {
    if (!this.session) return;
    if (this.timerHandle) clearTimeout(this.timerHandle);
    this.session.status = 'round_standings';
    this.session.revision++;
    this.broadcastState();
  }

  async nextQuestion() {
    if (!this.session) return;
    const { currentRound, currentQuestionIndex, structuredRounds, status } = this.session;
    if (status === 'question_active' || status === 'locked' || status === 'audio_playback') {
      const q = this.getActiveQuestion();
      const rObj = (currentRound >= 1 && currentRound <= 4) ? structuredRounds[currentRound - 1] : null;
      if (q && !q.isPractice && !rObj?.isUnscored) {
        await ClientScoringEngine.processReveal(
          this.session.id,
          q.id,
          Boolean(rObj?.isTiebreaker || currentRound === 4),
          rObj?.speedBonusXp || 50
        );
      }
    }
    if (currentRound >= 1 && currentRound <= 4) {
      const round = structuredRounds[currentRound - 1];
      if (round && round.questions && currentQuestionIndex + 1 < round.questions.length) {
        this.session.currentQuestionIndex++;
        this.startPreparationCountdown();
      } else {
        if (currentRound === 4 || round?.isTiebreaker) {
          this.session.status = 'finished';
          this.session.isFinalStandings = true;
        } else {
          this.session.status = 'round_standings';
        }
        this.session.revision++;
        this.broadcastState();
      }
    } else {
      this.session.status = 'finished';
      this.session.revision++;
      this.broadcastState();
    }
  }

  async voidQuestion(reason) {
    const q = this.getActiveQuestion();
    if (q && this.session) {
      await ClientScoringEngine.voidQuestion(this.session.id, q.id);
      this.broadcastState();
    }
  }

  getStandings() {
    if (!this.session) return [];
    const standings = [];
    for (const p of this.players.values()) {
      const score = ClientScoringEngine.getPlayerScore(this.session.id, p.id);
      standings.push({ playerId: p.id, displayName: p.display_name, balance: score.balance });
    }
    standings.sort((a, b) => b.balance - a.balance);
    let rank = 1;
    for (let i = 0; i < standings.length; i++) {
      if (i > 0 && standings[i].balance < standings[i - 1].balance) rank = i + 1;
      standings[i].rank = rank;
    }
    return standings;
  }

  getAudienceSafeState() {
    if (!this.session) return { status: 'no_session' };
    const { status, pin, currentRound, currentQuestionIndex, deadlineMs, isPaused, pausedRemainingMs, audioReplayed, revision, structuredRounds } = this.session;
    const roundObj = (currentRound >= 1 && currentRound <= 4) ? structuredRounds[currentRound - 1] : null;
    const q = this.getActiveQuestion();
    const isUnscored = Boolean(q?.isUnscored || roundObj?.isUnscored);
    const isTiebreaker = Boolean(roundObj?.isTiebreaker || currentRound === 4);
    const speedBonusXp = isTiebreaker ? (roundObj?.speedBonusXp || 50) : 0;

    let speedBonusWinner = null;
    if (isTiebreaker && (status === 'reveal') && q) {
      for (const sub of ClientScoringEngine.submissions.values()) {
        if (sub.sessionId === this.session.id && sub.questionId === q.id && sub.isFirstCorrect) {
          const pObj = this.players.get(sub.playerId);
          speedBonusWinner = {
            playerId: sub.playerId,
            displayName: pObj ? pObj.display_name : 'Fastest Player',
            bonusXp: sub.speedBonusXp || speedBonusXp
          };
          break;
        }
      }
    }

    let safeQ = null;
    if (q) {
      safeQ = {
        id: q.id || 'q_active',
        title: q.title || (q.subject ? 'Subject: ' + q.subject : (q.brief ? 'Prompt: ' + q.brief : 'Question ' + (currentQuestionIndex + 1))),
        type: q.type || 'image',
        prompt: q.prompt,
        subject: q.subject || null,
        options: q.options || ['Photographed', 'AI-generated'],
        passage1: q.passage1 || q.passageA || null,
        passage2: q.passage2 || q.passageB || null,
        passageA: q.passage1 || q.passageA || null,
        passageB: q.passage2 || q.passageB || null,
        mediaId: q.mediaId || null,
        isPractice: Boolean(q.isPractice),
        practiceIndex: this.practiceIndex,
        totalPractice: this.practiceSuite.length,
        isUnscored,
        isTiebreaker,
        speedBonusXp
      };
      if (status === 'reveal' || status === 'practice_reveal') {
        safeQ.answer = q.answer;
        safeQ.tell = q.tell;
        safeQ.provenance = q.provenance;
        if (speedBonusWinner) {
          safeQ.speedBonusWinner = speedBonusWinner;
        }
      }
    }

    let distribution = null;
    if ((status === 'locked' || status === 'reveal' || status === 'practice_reveal') && q) {
      distribution = {};
      for (const sub of ClientScoringEngine.submissions.values()) {
        if (sub.sessionId === this.session.id && sub.questionId === q.id) {
          distribution[sub.chosenOption] = (distribution[sub.chosenOption] || 0) + 1;
        }
      }
    }

    const standings = (status === 'round_standings' || status === 'finished') ? this.getStandings() : null;

    return {
      status,
      pin,
      currentRound,
      currentQuestionIndex,
      roundTitle: roundObj?.title || null,
      roundSubtitle: roundObj?.subtitle || null,
      roundLore: roundObj?.historicalContext || null,
      isUnscored,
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
      audioReplayed: Boolean(audioReplayed),
      revision,
      playerCount: this.players.size,
      question: safeQ,
      distribution,
      standings
    };
  }

  getPlayerState(playerId) {
    const safe = this.getAudienceSafeState();
    if (!this.session) return safe;
    const q = this.getActiveQuestion();
    const score = ClientScoringEngine.getPlayerScore(this.session.id, playerId);
    const standings = this.getStandings();
    const myStanding = standings.find(s => s.playerId === playerId) || { rank: standings.length || 1, balance: score.balance };

    let hasSubmitted = false;
    let submittedOption = null;
    let hasHint = false;
    let hintText = null;

    if (q) {
      const subKey = this.session.id + ':' + playerId + ':' + q.id;
      const sub = ClientScoringEngine.submissions.get(subKey);
      if (sub) {
        hasSubmitted = true;
        submittedOption = sub.chosenOption;
      }
      const hintKey = this.session.id + ':' + playerId + ':' + q.id;
      if (ClientScoringEngine.hints.has(hintKey)) {
        hasHint = true;
        hintText = q.hint;
      }
    }

    // Correctness & awarded XP remain private until official reveal!
    let result = null;
    if ((safe.status === 'reveal' || safe.status === 'practice_reveal') && q) {
      const isCorrect = (submittedOption === q.answer);
      const isUnscored = Boolean(safe.isUnscored || q.isPractice);
      const subKey = this.session.id + ':' + playerId + ':' + q.id;
      const sub = ClientScoringEngine.submissions.get(subKey);
      const speedBonusEarned = Boolean(!isUnscored && safe.isTiebreaker && isCorrect && sub?.isFirstCorrect);
      const speedBonusXp = speedBonusEarned ? (sub?.speedBonusXp || safe.speedBonusXp || 50) : 0;
      result = {
        isCorrect,
        submittedOption,
        correctAnswer: q.answer,
        deltaXp: (isCorrect && !isUnscored) ? (100 + speedBonusXp) : 0,
        speedBonusEarned,
        speedBonusXp,
        speedBonusWinner: safe.speedBonusWinner || null,
        balance: score.balance,
        rank: myStanding.rank,
        totalPlayers: standings.length,
        isUnscored
      };
    }

    return {
      ...safe,
      player: {
        id: playerId,
        balance: score.balance,
        rank: myStanding.rank,
        totalPlayers: standings.length,
        hasSubmitted,
        submittedOption,
        hasHint,
        hintText,
        result
      }
    };
  }

  getHostState() {
    const safe = this.getAudienceSafeState();
    const q = this.getActiveQuestion();
    return {
      ...safe,
      isHost: true,
      hasPackLoaded: Boolean(this.pack),
      activeQuestionAnswer: q ? q.answer : null,
      activeQuestionTell: q ? q.tell : null,
      activeQuestionProvenance: q ? q.provenance : null,
      standings: this.getStandings(),
      players: Array.from(this.players.values())
    };
  }

  broadcastState() {
    this.persistLocalSession();
    const safeState = this.getAudienceSafeState();
    if (this.bus) {
      this.bus.broadcast('state_update', safeState);
      this.bus.broadcast('host_state_update', this.getHostState());

      for (const playerId of this.players.keys()) {
        const playerState = this.getPlayerState(playerId);
        this.bus.broadcast('player_state_update', playerState, playerId);
      }
    }
  }
}

window.PRACTICE_SUITE = PRACTICE_SUITE;
window.ClientScoringEngine = ClientScoringEngine;
window.ClientGameManager = ClientGameManager;
