// tests/game.test.js
const test = require('node:test');
const assert = require('node:assert');
const GameManager = require('../server/game');

// Mock Socket.IO server
const mockIo = {
  to: () => ({ emit: () => {} }),
  emit: () => {}
};

test('Game Engine State Machine Tests', async (t) => {
  const gm = new GameManager(mockIo);
  await gm.initialize();

  let session = null;

  await t.test('Creates game session with randomized rounds and 6-digit PIN', async () => {
    session = await gm.createSession();
    assert.ok(session.id);
    assert.strictEqual(session.pin.length, 6);
    assert.strictEqual(session.status, 'lobby');
    assert.strictEqual(session.structuredRounds.length, 5);
    assert.strictEqual(session.structuredRounds[0].questions.length, 12);
    assert.strictEqual(session.structuredRounds[1].questions.length, 12);
    assert.strictEqual(session.structuredRounds[2].questions.length, 12);
    assert.strictEqual(session.structuredRounds[4].questions.length, 5);
    assert.strictEqual(session.structuredRounds[4].isTiebreaker, true);
  });

  await t.test('Player joins session and starting balance is 100 XP', async () => {
    const res = await gm.joinPlayer(session.pin, 'Shivangi');
    assert.ok(res.player.id);
    assert.strictEqual(res.player.display_name, 'Shivangi');
    assert.strictEqual(res.balance, 100);
    assert.ok(res.token);

    // Reconnecting restores player
    const reconn = await gm.joinPlayer(session.pin, 'Shivangi', res.token);
    assert.strictEqual(reconn.reconnected, true);
    assert.strictEqual(reconn.player.id, res.player.id);
    assert.strictEqual(reconn.balance, 100);
  });

  await t.test('Advances to Alan Turing 1950 imitation game intro card', async () => {
    await gm.advanceToIntro();
    assert.strictEqual(gm.session.status, 'intro');
  });

  await t.test('Launches practice question and tests safe state isolation', async () => {
    await gm.launchPracticeQuestion();
    assert.strictEqual(gm.session.status, 'practice_active');

    const audienceSafe = await gm.getAudienceSafeState();
    assert.strictEqual(audienceSafe.status, 'practice_active');
    // Answers and tells must NOT be present during question_active
    assert.strictEqual(audienceSafe.question.answer, undefined);
    assert.strictEqual(audienceSafe.question.tell, undefined);

    await gm.revealPracticeQuestion();
    assert.strictEqual(gm.session.status, 'practice_reveal');

    const revealedState = await gm.getAudienceSafeState();
    // Answer is revealed
    assert.ok(revealedState.question.answer);
    assert.ok(revealedState.question.tell);
  });

  await t.test('Starts Round 1 and preparation countdown', async () => {
    await gm.startRoundIntro(1);
    assert.strictEqual(gm.session.status, 'round_intro');
    assert.strictEqual(gm.session.currentRound, 1);
    assert.strictEqual(gm.session.joiningClosed, true);

    await gm.startPreparationCountdown();
    assert.strictEqual(gm.session.status, 'countdown');
    gm.clearTimers();
  });

  await t.test('Transitions to question active and locks submissions', async () => {
    await gm.launchCurrentQuestion();
    assert.strictEqual(gm.session.status, 'question_active');
    assert.ok(gm.session.deadlineMs > Date.now());

    await gm.lockSubmissions();
    assert.strictEqual(gm.session.status, 'locked');
  });

  await t.test('Showdown Round 4 dual-phase writing and voting', async () => {
    gm.session.currentRound = 4;
    gm.startShowdownWritingPhase();
    assert.strictEqual(gm.session.status, 'showdown_writing');

    // Human writer 1 and 2 submit text
    gm.submitShowdownText('writer_1', 'Eboard Writer 1', 'Sorry I took the fries! My battery was low.');
    gm.submitShowdownText('writer_2', 'Eboard Writer 2', 'I promise to bring curly fries to next meeting.');

    assert.strictEqual(gm.session.showdownWriters.size, 2);

    // Host triggers voting phase
    gm.prepareShowdownVoting(
      'Sorry I took the fries! My battery was low.',
      'I promise to bring curly fries to next meeting.',
      'BEEP BOOP. Optical sensors misidentified fried starch.'
    );

    assert.strictEqual(gm.session.status, 'showdown_voting');
    assert.strictEqual(gm.session.showdownMappings.options.length, 3);
    assert.ok(gm.session.showdownMappings.correctAnswer);

    await gm.revealShowdown();
    assert.strictEqual(gm.session.status, 'showdown_reveal');
  });

  await t.test('Round 5 Tiebreaker awards +50 bonus XP to first correct answer', async () => {
    gm.session.joiningClosed = false;
    const p1 = await gm.joinPlayer(session.pin, 'SpeedyAlice');
    const p2 = await gm.joinPlayer(session.pin, 'CarefulBob');
    const p3 = await gm.joinPlayer(session.pin, 'TooFastWrong');

    await gm.startRoundIntro(5);
    assert.strictEqual(gm.session.currentRound, 5);
    assert.strictEqual(gm.session.status, 'round_intro');

    await gm.launchCurrentQuestion();
    assert.strictEqual(gm.session.status, 'question_active');
    const q = gm.getActiveQuestion();
    assert.strictEqual(q.id, 'tb_q1');

    // Wrong answer submitted earliest must NOT claim the speed bonus
    const wrongOpt = q.options.find(o => o !== q.answer);
    await require('../server/scoring').submitAnswer(session.id, p3.player.id, q.id, wrongOpt, false);
    await require('../server/scoring').submitAnswer(session.id, p1.player.id, q.id, q.answer, true);
    await require('../server/scoring').submitAnswer(session.id, p2.player.id, q.id, q.answer, true);

    await gm.revealAnswer();
    assert.strictEqual(gm.session.status, 'reveal');

    const safe = await gm.getAudienceSafeState();
    assert.strictEqual(safe.isTiebreaker, true);
    assert.ok(safe.speedBonusWinner);
    assert.strictEqual(safe.speedBonusWinner.playerId, p1.player.id);
    assert.strictEqual(safe.speedBonusWinner.bonusXp, 50);

    const s1 = await require('../server/scoring').getPlayerScore(session.id, p1.player.id);
    const s2 = await require('../server/scoring').getPlayerScore(session.id, p2.player.id);
    const s3 = await require('../server/scoring').getPlayerScore(session.id, p3.player.id);
    assert.strictEqual(s1.balance, 250); // 100 start + 100 correct + 50 speed bonus
    assert.strictEqual(s2.balance, 200); // 100 start + 100 correct
    assert.strictEqual(s3.balance, 100); // 100 start + 0 wrong
    gm.clearTimers();
  });

  await t.test('Ends game cleanly', async () => {
    gm.endGame();
    assert.strictEqual(gm.session.status, 'finished');
  });
});
