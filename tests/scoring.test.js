// tests/scoring.test.js
const test = require('node:test');
const assert = require('node:assert');
const scoring = require('../server/scoring');
const { query } = require('../database/db');

test('Scoring Engine Tests', async (t) => {
  const sessionId = 'test_session_score_' + Date.now();
  const player1 = 'p_test_1';
  const player2 = 'p_test_2';
  const q1 = 'q_image_1';

  // Seed session and players in DB
  await query(
    'INSERT INTO game_sessions (id, pin, status, current_round, current_question_index, phase, deadline_ms, pack_id, pack_version, question_order, text_mappings, showdown_mappings) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)',
    [sessionId, '123456', 'lobby', 0, 0, 'lobby', 0, 'test_pack', '1.0.0', '[]', '{}', '{}']
  );

  await query('INSERT INTO players (id, session_id, token, display_name) VALUES ($1, $2, $3, $4)', [player1, sessionId, 'tok_1', 'Alice']);
  await query('INSERT INTO players (id, session_id, token, display_name) VALUES ($1, $2, $3, $4)', [player2, sessionId, 'tok_2', 'Bob']);

  await t.test('Initializes starting balance with 100 XP', async () => {
    const b1 = await scoring.initializePlayerLedger(sessionId, player1);
    const b2 = await scoring.initializePlayerLedger(sessionId, player2);
    assert.strictEqual(b1, 100);
    assert.strictEqual(b2, 100);

    const s1 = await scoring.getPlayerScore(sessionId, player1);
    assert.strictEqual(s1.balance, 100);
    assert.strictEqual(s1.history.length, 1);
    assert.strictEqual(s1.history[0].reason, 'STARTING_BALANCE');
  });

  await t.test('Purchasing hint deducts 25 XP and records in ledger', async () => {
    const hintRes = await scoring.purchaseHint(sessionId, player1, q1);
    assert.strictEqual(hintRes.success, true);
    assert.strictEqual(hintRes.balance, 75);

    const s1 = await scoring.getPlayerScore(sessionId, player1);
    assert.strictEqual(s1.balance, 75);

    // Cannot purchase duplicate hint for the same question
    const dupRes = await scoring.purchaseHint(sessionId, player1, q1);
    assert.strictEqual(dupRes.success, true);
    assert.strictEqual(dupRes.alreadyPurchased, true);
    assert.strictEqual(dupRes.balance, 75); // Balance unchanged
  });

  await t.test('Submitting answer locks submission', async () => {
    const subRes = await scoring.submitAnswer(sessionId, player1, q1, 'Photographed', true);
    assert.strictEqual(subRes.success, true);

    // Duplicate submission is rejected
    const dupSub = await scoring.submitAnswer(sessionId, player1, q1, 'AI-generated', false);
    assert.strictEqual(dupSub.success, false);
    assert.match(dupSub.reason, /already recorded/i);
  });

  await t.test('Cannot purchase hint after submitting answer', async () => {
    // Player 2 submits first
    await scoring.submitAnswer(sessionId, player2, q1, 'AI-generated', false);

    // Player 2 tries to buy hint now
    const hintAfterSub = await scoring.purchaseHint(sessionId, player2, q1);
    assert.strictEqual(hintAfterSub.success, false);
    assert.match(hintAfterSub.reason, /after an answer has been submitted/i);
  });

  await t.test('Revealing answer awards +100 XP to correct submissions only', async () => {
    await scoring.processQuestionReveal(sessionId, q1);

    const s1 = await scoring.getPlayerScore(sessionId, player1);
    // Player 1 had 75 XP (100 - 25 hint) + 100 correct = 175 XP
    assert.strictEqual(s1.balance, 175);

    const s2 = await scoring.getPlayerScore(sessionId, player2);
    // Player 2 was incorrect = 100 XP
    assert.strictEqual(s2.balance, 100);
  });

  await t.test('Calculates standings with proper ranks', async () => {
    const standings = await scoring.getSessionStandings(sessionId);
    assert.strictEqual(standings.length, 2);
    assert.strictEqual(standings[0].displayName, 'Alice');
    assert.strictEqual(standings[0].rank, 1);
    assert.strictEqual(standings[0].balance, 175);

    assert.strictEqual(standings[1].displayName, 'Bob');
    assert.strictEqual(standings[1].rank, 2);
    assert.strictEqual(standings[1].balance, 100);
  });

  await t.test('Voiding question reverses points and refunds hint', async () => {
    const voidRes = await scoring.voidQuestion(sessionId, q1, 'Test Emcee', 'Image glitched on projector');
    assert.strictEqual(voidRes.success, true);
    assert.strictEqual(voidRes.reversedPointsCount, 1);
    assert.strictEqual(voidRes.refundedHintsCount, 1);

    const s1 = await scoring.getPlayerScore(sessionId, player1);
    // Player 1 had 175 - 100 reversed + 25 hint refund = 100 XP
    assert.strictEqual(s1.balance, 100);

    const s2 = await scoring.getPlayerScore(sessionId, player2);
    // Player 2 had 100 XP (unchanged)
    assert.strictEqual(s2.balance, 100);
  });

  await t.test('Manual host adjustment modifies balance with audit reason', async () => {
    const adj = await scoring.applyHostAdjustment(sessionId, player1, 50, 'Tie break playoff win', 'Host Emcee');
    assert.strictEqual(adj.success, true);
    assert.strictEqual(adj.balance, 150);

    const s1 = await scoring.getPlayerScore(sessionId, player1);
    assert.strictEqual(s1.balance, 150);
  });

  await t.test('Tiebreaker speed bonus awards +50 bonus XP strictly to first correct respondent and reverses cleanly on void', async () => {
    const player3 = 'p_test_3';
    await query('INSERT INTO players (id, session_id, token, display_name) VALUES ($1, $2, $3, $4)', [player3, sessionId, 'tok_3', 'Charlie']);
    await scoring.initializePlayerLedger(sessionId, player3);

    const tbQ = 'tb_speed_test_q1';
    // Charlie answers wrong first; Bob answers right second (1st correct); Alice answers right third (2nd correct)
    await scoring.submitAnswer(sessionId, player3, tbQ, 'Photographed', false);
    await scoring.submitAnswer(sessionId, player2, tbQ, 'AI-generated', true);
    await scoring.submitAnswer(sessionId, player1, tbQ, 'AI-generated', true);

    const res = await scoring.processQuestionReveal(sessionId, tbQ, { isTiebreaker: true, speedBonusXp: 50 });
    assert.strictEqual(res.firstCorrectPlayerId, player2);
    assert.strictEqual(res.bonusXp, 50);

    // Bob started at 100 -> +100 + 50 = 250
    const s2After = await scoring.getPlayerScore(sessionId, player2);
    assert.strictEqual(s2After.balance, 250);

    // Alice was at 150 -> +100 = 250 (no speed bonus)
    const s1After = await scoring.getPlayerScore(sessionId, player1);
    assert.strictEqual(s1After.balance, 250);

    // Void reverses both base 100 and speed bonus 50 cleanly
    const voidRes = await scoring.voidQuestion(sessionId, tbQ, 'Test Emcee', 'Void tiebreaker test');
    assert.strictEqual(voidRes.reversedPointsCount, 3);
    assert.strictEqual((await scoring.getPlayerScore(sessionId, player2)).balance, 100);
    assert.strictEqual((await scoring.getPlayerScore(sessionId, player1)).balance, 150);
  });
});
