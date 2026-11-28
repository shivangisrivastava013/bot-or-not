// public/js/client_engine.js
// Client-side Authoritative Game Engine & Score Ledger for GitHub Pages execution

const ClientScoringEngine = {
  ledger: [],
  submissions: new Map(),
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
    const key = `${sessionId}:${playerId}:${questionId}`;
    if (this.hints.has(key)) {
      const s = this.getPlayerScore(sessionId, playerId);
      return { success: true, alreadyPurchased: true, balance: s.balance };
    }
    if (this.submissions.has(key)) {
      return { success: false, reason: 'Hints cannot be purchased after an answer has been submitted.' };
    }

    const current = this.getPlayerScore(sessionId, playerId);
    if (current.balance < 25) {
      return { success: false, reason: 'Insufficient XP.' };
    }
    const newBalance = current.balance - 25;
    this.hints.set(key, { sessionId, playerId, questionId, cost: 25, refunded: false, actionId });
    this.ledger.push({
      sessionId,
      playerId,
      deltaXp: -25,
      balanceAfter: newBalance,
      reason: 'HINT_PURCHASE',
      actionId,
      createdAt: Date.now()
    });
    return { success: true, balance: newBalance };
  },

  async submitAnswer(sessionId, playerId, questionId, chosenOption, isCorrect, actionId) {
    const key = `${sessionId}:${playerId}:${questionId}`;
    if (this.submissions.has(key)) {
      return { success: false, reason: 'Answer already recorded.' };
    }
    this.submissions.set(key, { sessionId, playerId, questionId, chosenOption, isCorrect, actionId });
    return { success: true, chosenOption };
  },

  async processReveal(sessionId, questionId) {
    for (const sub of this.submissions.values()) {
      if (sub.sessionId === sessionId && sub.questionId === questionId && sub.isCorrect) {
        const alreadyAwarded = this.ledger.some(l => l.sessionId === sessionId && l.playerId === sub.playerId && l.reason === 'CORRECT_ANSWER');
        if (!alreadyAwarded) {
          const s = this.getPlayerScore(sessionId, sub.playerId);
          const newBal = s.balance + 100;
          this.ledger.push({
            sessionId,
            playerId: sub.playerId,
            deltaXp: 100,
            balanceAfter: newBal,
            reason: 'CORRECT_ANSWER',
            createdAt: Date.now()
          });
        }
      }
    }
  },

  async voidQuestion(sessionId, questionId) {
    // Reverse points
    for (const sub of this.submissions.values()) {
      if (sub.sessionId === sessionId && sub.questionId === questionId && sub.isCorrect) {
        const s = this.getPlayerScore(sessionId, sub.playerId);
        this.ledger.push({
          sessionId,
          playerId: sub.playerId,
          deltaXp: -100,
          balanceAfter: s.balance - 100,
          reason: 'VOID_REVERSAL',
          createdAt: Date.now()
        });
      }
    }
    // Refund hints
    const key = `${sessionId}:${questionId}`;
    for (const hint of this.hints.values()) {
      if (hint.sessionId === sessionId && hint.questionId === questionId && !hint.refunded) {
        hint.refunded = true;
        const s = this.getPlayerScore(sessionId, hint.playerId);
        this.ledger.push({
          sessionId,
          playerId: hint.playerId,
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

window.ClientScoringEngine = ClientScoringEngine;
