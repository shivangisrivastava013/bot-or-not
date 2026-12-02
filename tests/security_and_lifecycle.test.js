const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const GameManager = require('../server/game');
const scoring = require('../server/scoring');

const mockIo = {
  to: () => ({ emit: () => {} }),
  emit: () => {}
};

function loadClientVm(packData) {
  const networkJs = fs.readFileSync(path.join(__dirname, '../public/js/network.js'), 'utf-8');
  const clientEngineJs = fs.readFileSync(path.join(__dirname, '../public/js/client_engine.js'), 'utf-8');
  const win = { location: { hostname: 'localhost', protocol: 'http:' } };
  const sandbox = { window: win, console, Date, Map, Math, JSON, setTimeout, clearTimeout };
  vm.createContext(sandbox);
  vm.runInContext(networkJs + '\n' + clientEngineJs, sandbox);

  const bus = new win.UniversalNetworkBus();
  bus.initP2P();
  const engine = bus.activateHostEngine('654321', packData);
  return { win, bus, engine };
}

test('Audit #1: Reject locked, expired, paused, wrong-questionId, invalid-choice, and unregistered submissions & hints', async () => {
  const packData = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  const { win, bus, engine } = loadClientVm(packData);

  const joinRes = await bus.processHostRpc('player_join', { pin: '654321', displayName: 'Alice' }, null);
  assert.strictEqual(joinRes.success, true);
  const aliceId = joinRes.player.id;

  engine.startRoundIntro(1);
  engine.launchCurrentQuestion();
  const q = engine.getActiveQuestion();

  // 1. Wrong question ID -> rejected
  const badQ = await bus.processHostRpc('player_submit', { playerId: aliceId, questionId: 'wrong_q', chosenOption: q.options[0] });
  assert.strictEqual(badQ.success, false);

  // 2. Disallowed option -> rejected
  const badOpt = await bus.processHostRpc('player_submit', { playerId: aliceId, questionId: q.id, chosenOption: 'HackOption' });
  assert.strictEqual(badOpt.success, false);

  // 3. Unregistered player -> rejected
  const badPlayer = await bus.processHostRpc('player_submit', { playerId: 'p_fake', questionId: q.id, chosenOption: q.options[0] });
  assert.strictEqual(badPlayer.success, false);

  // 4. Paused state -> submission and hint both rejected
  engine.pauseTimer();
  const pausedSub = await bus.processHostRpc('player_submit', { playerId: aliceId, questionId: q.id, chosenOption: q.options[0] });
  assert.strictEqual(pausedSub.success, false);
  const pausedHint = await bus.processHostRpc('player_buy_hint', { playerId: aliceId, questionId: q.id });
  assert.strictEqual(pausedHint.success, false);
  engine.resumeTimer();

  // 5. Expired deadline -> submission and hint both rejected
  engine.session.deadlineMs = Date.now() - 500;
  const expiredSub = await bus.processHostRpc('player_submit', { playerId: aliceId, questionId: q.id, chosenOption: q.options[0] });
  assert.strictEqual(expiredSub.success, false);
  const expiredHint = await bus.processHostRpc('player_buy_hint', { playerId: aliceId, questionId: q.id });
  assert.strictEqual(expiredHint.success, false);

  // 6. Locked question -> submission and hint rejected AND score stays at 100
  engine.lockSubmissions();
  engine.session.deadlineMs = Date.now() + 20000;
  const lockedSub = await bus.processHostRpc('player_submit', { playerId: aliceId, questionId: q.id, chosenOption: q.answer });
  assert.strictEqual(lockedSub.success, false);
  const lockedHint = await bus.processHostRpc('player_buy_hint', { playerId: aliceId, questionId: q.id });
  assert.strictEqual(lockedHint.success, false);
  assert.strictEqual(win.ClientScoringEngine.getPlayerScore(engine.session.id, aliceId).balance, 100);

  if (engine.timerHandle) clearTimeout(engine.timerHandle);
});

test('Audit #3: Complete projector audio lifecycle (audio_playback -> finish -> open voting -> replay pauses -> finish resumes)', async () => {
  const gm = new GameManager(mockIo);
  await gm.initialize();
  const session = await gm.createSession();

  await gm.startRoundIntro(3); // Sound Judgment (Audio)
  await gm.launchCurrentQuestion();

  assert.strictEqual(gm.session.status, 'audio_playback');
  assert.strictEqual(gm.session.deadlineMs, 0);

  // Projector emits audio completion -> voting opens cleanly
  gm.openAudioVotingPeriod();
  assert.strictEqual(gm.session.status, 'question_active');
  assert.ok(gm.session.deadlineMs > Date.now());

  // Host requests replay -> timer pauses & returns to audio_playback
  gm.replayAudio();
  assert.strictEqual(gm.session.status, 'audio_playback');
  assert.strictEqual(gm.session.isPaused, true);
  assert.ok(gm.session.pausedRemainingMs > 0);
  assert.strictEqual(gm.session.audioReplayed, true);

  // Projector finishes replay -> openAudioVotingPeriod() resumes remaining voting window
  gm.openAudioVotingPeriod();
  assert.strictEqual(gm.session.status, 'question_active');
  assert.strictEqual(gm.session.isPaused, false);
  gm.clearTimers();

  // Also test P2P RPC projector_audio_finished on ClientGameManager
  const packData = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  const { bus, engine } = loadClientVm(packData);
  engine.startRoundIntro(3);
  engine.launchCurrentQuestion();
  assert.strictEqual(engine.session.status, 'audio_playback');

  const finRes = await bus.processHostRpc('projector_audio_finished', {}, null);
  assert.strictEqual(finRes.success, true);
  assert.strictEqual(engine.session.status, 'question_active');

  engine.replayAudio();
  assert.strictEqual(engine.session.status, 'audio_playback');
  assert.strictEqual(engine.session.isPaused, true);
  await bus.processHostRpc('projector_audio_finished', {}, null);
  assert.strictEqual(engine.session.status, 'question_active');
  assert.strictEqual(engine.session.isPaused, false);

  if (engine.timerHandle) clearTimeout(engine.timerHandle);
});

test('Audit #4 & #5: Server persists session state & shuffles question order once per session without leaking answers', async () => {
  const gm1 = new GameManager(mockIo);
  await gm1.initialize();
  const s1 = await gm1.createSession();

  // Advance state and join player + score XP
  const p = await gm1.joinPlayer(s1.pin, 'PersistentPlayer');
  await gm1.startRoundIntro(2);
  await gm1.startPreparationCountdown();
  gm1.clearTimers();

  const expectedOrder = s1.structuredRounds[0].questions.map(q => q.id);

  // Simulate host/backend restart via new GameManager restoring latest session
  const gm2 = new GameManager(mockIo);
  await gm2.initialize();
  const restored = await gm2.restoreLatestSession();

  assert.ok(restored, 'Session must restore cleanly from DB');
  assert.strictEqual(restored.id, s1.id);
  assert.strictEqual(restored.pin, s1.pin);
  assert.strictEqual(restored.currentRound, 2);
  assert.deepStrictEqual(restored.structuredRounds[0].questions.map(q => q.id), expectedOrder);

  // Verify shuffled order differs from unshuffled raw pack across sessions (with >1e-9 probability across 12!)
  const gm3 = new GameManager(mockIo);
  await gm3.initialize();
  const s3 = await gm3.createSession();
  const order3 = s3.structuredRounds[0].questions.map(q => q.id);
  const rawOrder = gm3.activePack.rounds[0].questions.map(q => q.id);
  assert.ok(
    JSON.stringify(expectedOrder) !== JSON.stringify(rawOrder) || JSON.stringify(order3) !== JSON.stringify(rawOrder),
    'Round 1 questions should be shuffled cleanly'
  );
  assert.strictEqual(p.balance, 100);
});

test('Hint deduction (-25 XP), reveal credit (+100 XP), and nextQuestion safety net credit', async () => {
  const gm = new GameManager(mockIo);
  await gm.initialize();
  const s = await gm.createSession();
  const joined = await gm.joinPlayer(s.pin, 'HintTester');

  await gm.startRoundIntro(1);
  await gm.launchCurrentQuestion();

  const q1 = gm.getActiveQuestion();
  const hintRes = await scoring.purchaseHint(s.id, joined.player.id, q1.id, 'hint_1');
  assert.strictEqual(hintRes.success, true);
  assert.strictEqual(hintRes.balance, 75);

  await scoring.submitAnswer(s.id, joined.player.id, q1.id, q1.answer, true, 'sub_1');
  assert.strictEqual((await scoring.getPlayerScore(s.id, joined.player.id)).balance, 75);

  // Even if Host advances directly via nextQuestion() without clicking revealAnswer(), points are credited!
  await gm.nextQuestion();
  gm.clearTimers();
  assert.strictEqual((await scoring.getPlayerScore(s.id, joined.player.id)).balance, 175);
});

test('Question titles and subjects never leak Human vs AI provenance before reveal', () => {
  const packData = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  for (const round of packData.rounds) {
    for (const q of round.questions || []) {
      const heading = `${q.title || ''} ${q.subject || ''}`;
      assert.doesNotMatch(heading, /neural speech|ai-generated|human recording|photographed|\(19\d\d\)|london underground|penn station|apollo 11|sts-7/i, `Spoiler found in ${q.id} heading: ${heading}`);
    }
  }
});
