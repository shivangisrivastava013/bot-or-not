// server/scoring.js
const { query } = require('../database/db');

const STARTING_XP = 100;
const CORRECT_ANSWER_XP = 100;
const TIEBREAKER_SPEED_BONUS_XP = 50;
const HINT_COST_XP = 25;

/**
 * Initializes a new player's score ledger with starting balance
 */
async function initializePlayerLedger(sessionId, playerId) {
  const check = await query(
    'SELECT id FROM score_ledger WHERE session_id = $1 AND player_id = $2 AND reason = $3',
    [sessionId, playerId, 'STARTING_BALANCE']
  );
  if (check.rows.length > 0) return STARTING_XP;

  await query(
    'INSERT INTO score_ledger (session_id, player_id, question_id, delta_xp, balance_after, reason) VALUES ($1, $2, $3, $4, $5, $6)',
    [sessionId, playerId, null, STARTING_XP, STARTING_XP, 'STARTING_BALANCE']
  );
  return STARTING_XP;
}

/**
 * Gets player's current balance and full ledger history
 */
async function getPlayerScore(sessionId, playerId) {
  const res = await query(
    'SELECT * FROM score_ledger WHERE session_id = $1 AND player_id = $2 ORDER BY id ASC',
    [sessionId, playerId]
  );
  if (res.rows.length === 0) {
    return { balance: 0, history: [] };
  }
  const lastEntry = res.rows[res.rows.length - 1];
  return {
    balance: lastEntry.balance_after,
    history: res.rows
  };
}

/**
 * Purchase hint for a question
 */
async function purchaseHint(sessionId, playerId, questionId, actionId = null) {
  // Check if hint was already purchased for this question
  const existing = await query(
    'SELECT * FROM hint_purchases WHERE session_id = $1 AND player_id = $2 AND question_id = $3',
    [sessionId, playerId, questionId]
  );
  if (existing.rows.length > 0) {
    const score = await getPlayerScore(sessionId, playerId);
    return { success: true, alreadyPurchased: true, balance: score.balance };
  }

  // Check if player has already submitted an answer (hints must be purchased before submission)
  const subCheck = await query(
    'SELECT id FROM submissions WHERE session_id = $1 AND player_id = $2 AND question_id = $3',
    [sessionId, playerId, questionId]
  );
  if (subCheck.rows.length > 0) {
    return { success: false, reason: 'Hints cannot be purchased after an answer has been submitted.' };
  }

  const current = await getPlayerScore(sessionId, playerId);
  if (current.balance < HINT_COST_XP) {
    return { success: false, reason: 'Insufficient XP balance to purchase hint (25 XP required).' };
  }

  const newBalance = current.balance - HINT_COST_XP;

  // Record in hint purchases table
  await query(
    'INSERT INTO hint_purchases (session_id, player_id, question_id, cost, refunded, action_id) VALUES ($1, $2, $3, $4, $5, $6)',
    [sessionId, playerId, questionId, HINT_COST_XP, false, actionId]
  );

  // Record in ledger
  await query(
    'INSERT INTO score_ledger (session_id, player_id, question_id, delta_xp, balance_after, reason, action_id) VALUES ($1, $2, $3, $4, $5, $6, $7)',
    [sessionId, playerId, questionId, -HINT_COST_XP, newBalance, 'HINT_PURCHASE', actionId]
  );

  return { success: true, balance: newBalance };
}

/**
 * Submit answer for active question
 */
async function submitAnswer(sessionId, playerId, questionId, chosenOption, isCorrect, actionId = null) {
  // Check if already submitted
  const existing = await query(
    'SELECT * FROM submissions WHERE session_id = $1 AND player_id = $2 AND question_id = $3',
    [sessionId, playerId, questionId]
  );
  if (existing.rows.length > 0) {
    return { success: false, reason: 'One locked submission per question. Answer already recorded.' };
  }

  await query(
    'INSERT INTO submissions (session_id, player_id, question_id, chosen_option, is_correct, action_id) VALUES ($1, $2, $3, $4, $5, $6)',
    [sessionId, playerId, questionId, chosenOption, isCorrect, actionId]
  );

  return { success: true, chosenOption };
}

/**
 * Awards points to all players who answered correctly on reveal.
 * For tiebreaker questions, awards extra speedBonusXp to the first player to submit the right answer.
 */
async function processQuestionReveal(sessionId, questionId, options = {}) {
  const { isTiebreaker = false, speedBonusXp = TIEBREAKER_SPEED_BONUS_XP } = options || {};

  // Fetch all submissions for this question ordered earliest first
  const subs = await query(
    'SELECT player_id, is_correct, submitted_at FROM submissions WHERE session_id = $1 AND question_id = $2 ORDER BY submitted_at ASC, id ASC',
    [sessionId, questionId]
  );

  // Ensure deterministic chronological ordering even for mock store
  const sortedSubs = [...subs.rows].sort((a, b) => {
    const tA = a.submitted_at ? new Date(a.submitted_at).getTime() : 0;
    const tB = b.submitted_at ? new Date(b.submitted_at).getTime() : 0;
    return tA - tB;
  });

  let firstCorrectPlayerId = null;

  for (const sub of sortedSubs) {
    if (sub.is_correct) {
      if (!firstCorrectPlayerId) {
        firstCorrectPlayerId = sub.player_id;
      }

      // Check if base points were already awarded
      const ledgerCheck = await query(
        'SELECT id FROM score_ledger WHERE session_id = $1 AND player_id = $2 AND question_id = $3 AND reason = $4',
        [sessionId, sub.player_id, questionId, 'CORRECT_ANSWER']
      );
      if (ledgerCheck.rows.length === 0) {
        const score = await getPlayerScore(sessionId, sub.player_id);
        const newBalance = score.balance + CORRECT_ANSWER_XP;
        await query(
          'INSERT INTO score_ledger (session_id, player_id, question_id, delta_xp, balance_after, reason) VALUES ($1, $2, $3, $4, $5, $6)',
          [sessionId, sub.player_id, questionId, CORRECT_ANSWER_XP, newBalance, 'CORRECT_ANSWER']
        );
      }
    }
  }

  // Award extra speed bonus to the first correct respondent in tiebreaker mode
  if (isTiebreaker && firstCorrectPlayerId && speedBonusXp > 0) {
    const bonusCheck = await query(
      'SELECT id FROM score_ledger WHERE session_id = $1 AND question_id = $2 AND reason = $3',
      [sessionId, questionId, 'TIEBREAKER_SPEED_BONUS']
    );
    if (bonusCheck.rows.length === 0) {
      const score = await getPlayerScore(sessionId, firstCorrectPlayerId);
      const newBalance = score.balance + speedBonusXp;
      await query(
        'INSERT INTO score_ledger (session_id, player_id, question_id, delta_xp, balance_after, reason) VALUES ($1, $2, $3, $4, $5, $6)',
        [sessionId, firstCorrectPlayerId, questionId, speedBonusXp, newBalance, 'TIEBREAKER_SPEED_BONUS']
      );
    }
  }

  return {
    firstCorrectPlayerId,
    bonusXp: (isTiebreaker && firstCorrectPlayerId) ? speedBonusXp : 0
  };
}

/**
 * Returns the winner of the first-correct speed bonus for a given tiebreaker question
 */
async function getTiebreakerSpeedWinner(sessionId, questionId, speedBonusXp = TIEBREAKER_SPEED_BONUS_XP) {
  const subs = await query(
    'SELECT player_id, is_correct, submitted_at FROM submissions WHERE session_id = $1 AND question_id = $2 ORDER BY submitted_at ASC, id ASC',
    [sessionId, questionId]
  );
  const sortedSubs = [...subs.rows].sort((a, b) => {
    const tA = a.submitted_at ? new Date(a.submitted_at).getTime() : 0;
    const tB = b.submitted_at ? new Date(b.submitted_at).getTime() : 0;
    return tA - tB;
  });

  const firstCorrect = sortedSubs.find(s => s.is_correct);
  if (!firstCorrect) return null;

  const playersRes = await query('SELECT id, display_name FROM players WHERE session_id = $1', [sessionId]);
  const playerRow = playersRes.rows.find(p => p.id === firstCorrect.player_id);

  return {
    playerId: firstCorrect.player_id,
    displayName: playerRow ? playerRow.display_name : 'Player',
    bonusXp: speedBonusXp
  };
}

/**
 * Voids a question: reverses awarded points (including speed bonuses) and refunds purchased hints
 */
async function voidQuestion(sessionId, questionId, hostActor, reasonText = 'Host voided question') {
  // 1. Find all players who received base points or speed bonus for this question and reverse them
  const awardedBase = await query(
    'SELECT player_id, delta_xp FROM score_ledger WHERE session_id = $1 AND question_id = $2 AND reason = $3',
    [sessionId, questionId, 'CORRECT_ANSWER']
  );
  const awardedBonus = await query(
    'SELECT player_id, delta_xp FROM score_ledger WHERE session_id = $1 AND question_id = $2 AND reason = $3',
    [sessionId, questionId, 'TIEBREAKER_SPEED_BONUS']
  );
  const allAwarded = [...awardedBase.rows, ...awardedBonus.rows];

  for (const entry of allAwarded) {
    const current = await getPlayerScore(sessionId, entry.player_id);
    const newBalance = current.balance - entry.delta_xp;
    await query(
      'INSERT INTO score_ledger (session_id, player_id, question_id, delta_xp, balance_after, reason) VALUES ($1, $2, $3, $4, $5, $6)',
      [sessionId, entry.player_id, questionId, -entry.delta_xp, newBalance, 'VOID_QUESTION_REVERSAL']
    );
  }

  // 2. Find all hint purchases that have not been refunded and refund them
  const hints = await query(
    'SELECT id, player_id, cost FROM hint_purchases WHERE session_id = $1 AND question_id = $2 AND refunded = false',
    [sessionId, questionId]
  );

  for (const h of hints.rows) {
    const current = await getPlayerScore(sessionId, h.player_id);
    const newBalance = current.balance + h.cost;
    await query(
      'INSERT INTO score_ledger (session_id, player_id, question_id, delta_xp, balance_after, reason) VALUES ($1, $2, $3, $4, $5, $6)',
      [sessionId, h.player_id, questionId, h.cost, newBalance, 'VOID_QUESTION_HINT_REFUND']
    );
    // Mark as refunded
    h.refunded = true;
  }

  // 3. Record in audit log
  await query(
    'INSERT INTO audit_log (session_id, actor, action, reason, details) VALUES ($1, $2, $3, $4, $5)',
    [sessionId, hostActor, 'VOID_QUESTION', reasonText, JSON.stringify({ questionId })]
  );

  return { success: true, reversedPointsCount: allAwarded.length, refundedHintsCount: hints.rows.length };
}

/**
 * Manual host adjustment with required reason
 */
async function applyHostAdjustment(sessionId, playerId, deltaXp, reason, hostActor) {
  if (!reason || !reason.trim()) {
    throw new Error('Host adjustments require an explicit reason.');
  }
  const current = await getPlayerScore(sessionId, playerId);
  const newBalance = current.balance + deltaXp;

  await query(
    'INSERT INTO score_ledger (session_id, player_id, question_id, delta_xp, balance_after, reason) VALUES ($1, $2, $3, $4, $5, $6)',
    [sessionId, playerId, null, deltaXp, newBalance, `HOST_ADJUSTMENT: ${reason.trim()}`]
  );

  await query(
    'INSERT INTO audit_log (session_id, actor, action, reason, details) VALUES ($1, $2, $3, $4, $5)',
    [sessionId, hostActor, 'HOST_ADJUSTMENT', reason.trim(), JSON.stringify({ playerId, deltaXp, newBalance })]
  );

  return { success: true, balance: newBalance };
}

/**
 * Calculates current standings across all non-practice players
 */
async function getSessionStandings(sessionId) {
  const playersRes = await query(
    'SELECT id, display_name, is_practice_only FROM players WHERE session_id = $1',
    [sessionId]
  );

  const standings = [];
  for (const p of playersRes.rows) {
    if (p.is_practice_only) continue;
    const score = await getPlayerScore(sessionId, p.id);
    standings.push({
      playerId: p.id,
      displayName: p.display_name,
      balance: score.balance
    });
  }

  // Sort by balance descending
  standings.sort((a, b) => b.balance - a.balance);

  // Assign ranks (handling ties properly: 1, 2, 2, 4...)
  let currentRank = 1;
  for (let i = 0; i < standings.length; i++) {
    if (i > 0 && standings[i].balance < standings[i - 1].balance) {
      currentRank = i + 1;
    }
    standings[i].rank = currentRank;
  }

  return standings;
}

module.exports = {
  STARTING_XP,
  CORRECT_ANSWER_XP,
  TIEBREAKER_SPEED_BONUS_XP,
  HINT_COST_XP,
  initializePlayerLedger,
  getPlayerScore,
  purchaseHint,
  submitAnswer,
  processQuestionReveal,
  getTiebreakerSpeedWinner,
  voidQuestion,
  applyHostAdjustment,
  getSessionStandings
};
