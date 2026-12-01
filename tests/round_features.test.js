const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

test('Round 1: 12 verified image questions', () => {
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  const r1 = pack.rounds[0];
  assert.strictEqual(r1.questions.length, 12, 'Round 1 must have 12 questions');
  for (const q of r1.questions) {
    assert.ok(q.mediaId, `Question ${q.id} must have mediaId`);
    const imgPath = path.join(__dirname, '../public/media', `${q.mediaId}.png`);
    assert.ok(fs.existsSync(imgPath), `Image file ${q.mediaId}.png must exist in public/media`);
  }
});

test('Round 2: 12 text questions with Passage 1 / Passage 2 options and sacred scriptures', () => {
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  const r2 = pack.rounds[1];
  assert.strictEqual(r2.questions.length, 12, 'Round 2 must have 12 questions');
  for (const q of r2.questions) {
    assert.deepStrictEqual(q.options, ['Passage 1', 'Passage 2'], `Question ${q.id} options must be Passage 1 and Passage 2`);
    assert.ok(q.answer === 'Passage 1' || q.answer === 'Passage 2', `Question ${q.id} answer must be Passage 1 or Passage 2`);
    assert.ok(!q.options.includes('Human') && !q.options.includes('AI'), `Options must not say Human or AI directly`);
  }

  // Verify scriptures are included
  const allText = JSON.stringify(r2.questions);
  assert.ok(allText.includes('Ecclesiastes') || allText.includes('season'), 'Must include Ecclesiastes scripture');
  assert.ok(allText.includes('Bhagavad Gita') || allText.includes('Karmanye'), 'Must include Bhagavad Gita scripture');
  assert.ok(allText.includes('Corinthians') || allText.includes('Love is patient'), 'Must include Corinthians scripture');
  assert.ok(allText.includes('Psalm') || allText.includes('shepherd'), 'Must include Psalm 23 scripture');
  assert.ok(allText.includes('Dao De Jing') || allText.includes('Tao Te Ching') || allText.includes('eternal Tao'), 'Must include Dao De Jing scripture');
});

test('Round 3: 12 audio questions with high-clarity tracks', () => {
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  const r3 = pack.rounds[2];
  assert.strictEqual(r3.questions.length, 12, 'Round 3 must have 12 questions');
  for (let i = 1; i <= 12; i++) {
    const fn = i < 10 ? `audio_track_0${i}.mp3` : `audio_track_${i}.mp3`;
    assert.ok(fs.existsSync(path.join(__dirname, '../public/media', fn)), `Audio file ${fn} must exist in public/media`);
  }
});

test('Round 4: Unscored fun challenge and UI writing space', () => {
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  const r4 = pack.rounds[3];
  assert.strictEqual(r4.isUnscored, true, 'Round 4 must be marked isUnscored: true');

  const indexHtml = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf-8');
  assert.ok(indexHtml.includes('id="creativeWritingContainer"'), 'index.html must have creativeWritingContainer');
  assert.ok(indexHtml.includes('id="creativeResponseInput"'), 'index.html must have creativeResponseInput');
  assert.ok(indexHtml.includes('id="creativeWordCounter"'), 'index.html must have creativeWordCounter');

  const projectorHtml = fs.readFileSync(path.join(__dirname, '../public/projector.html'), 'utf-8');
  assert.ok(projectorHtml.includes('id="stageRoundLore"'), 'projector.html must have stageRoundLore view');
  assert.ok(projectorHtml.includes('gwics-logo.png'), 'projector.html must include GWiCS logo');
  assert.ok(projectorHtml.includes('njit-logo.png'), 'projector.html must include NJIT logo');
});

test('Round 5: 5-question Speed Tiebreaker with media & UI hooks', async () => {
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  const r5 = pack.rounds[4];
  assert.ok(r5, 'Round 5 tiebreaker must exist');
  assert.strictEqual(r5.roundNumber, 5);
  assert.strictEqual(r5.isTiebreaker, true);
  assert.strictEqual(r5.speedBonusXp, 50);
  assert.strictEqual(r5.questions.length, 5, 'Tiebreaker must have exactly 5 questions');

  assert.ok(fs.existsSync(path.join(__dirname, '../public/media/img_cat_res01.png')), 'tb_q1 image must exist');
  assert.ok(fs.existsSync(path.join(__dirname, '../public/media/audio_tb_03.mp3')), 'tb_q3 audio must exist');
  assert.ok(fs.existsSync(path.join(__dirname, '../public/media/img_tb_04.png')), 'tb_q4 image must exist');

  const indexHtml = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf-8');
  assert.ok(indexHtml.includes('id="hStartRound5Btn"'), 'Host drawer must include Tiebreaker launch button');
  assert.ok(indexHtml.includes('id="tiebreakerSpeedBadge"'), 'Question screen must include tiebreaker speed bonus banner');

  const projectorHtml = fs.readFileSync(path.join(__dirname, '../public/projector.html'), 'utf-8');
  assert.ok(projectorHtml.includes('id="stageTiebreakerBanner"'), 'Projector must show tiebreaker speed banner');
  assert.ok(projectorHtml.includes('id="stageSpeedBonusWinnerBadge"'), 'Projector must show tiebreaker speed bonus winner');

  const clientEngineJs = fs.readFileSync(path.join(__dirname, '../public/js/client_engine.js'), 'utf-8');
  assert.ok(clientEngineJs.includes('TIEBREAKER_SPEED_BONUS'), 'ClientScoringEngine must record TIEBREAKER_SPEED_BONUS');
  assert.ok(clientEngineJs.includes('isFirstCorrect'), 'ClientScoringEngine must track isFirstCorrect');

  // Behavioral test of ClientGameManager & ClientScoringEngine for Tiebreaker
  const vm = require('vm');
  const sandbox = { window: {}, console, Date, Map, Math, JSON, setTimeout };
  vm.createContext(sandbox);
  vm.runInContext(clientEngineJs, sandbox);

  const mgr = new sandbox.window.ClientGameManager(null);
  mgr.initSession('999111');
  const resA = await mgr.joinPlayer('999111', 'PlayerA');
  const resB = await mgr.joinPlayer('999111', 'PlayerB');

  mgr.startRoundIntro(5);
  mgr.launchCurrentQuestion();
  const q = mgr.getActiveQuestion();
  assert.strictEqual(q.id, 'tb_q1');

  // PlayerA answers correctly first
  const subA = await sandbox.window.ClientScoringEngine.submitAnswer(
    mgr.session.id, resA.player.id, q.id, q.answer, true, 'a1', false, true, 50
  );
  assert.strictEqual(subA.isFirstCorrect, true);
  assert.strictEqual(subA.deltaXp, 150);
  assert.strictEqual(subA.balance, 250);

  // PlayerB answers correctly second
  const subB = await sandbox.window.ClientScoringEngine.submitAnswer(
    mgr.session.id, resB.player.id, q.id, q.answer, true, 'b1', false, true, 50
  );
  assert.strictEqual(subB.isFirstCorrect, false);
  assert.strictEqual(subB.deltaXp, 100);
  assert.strictEqual(subB.balance, 200);

  await mgr.revealAnswer();
  const safe = mgr.getAudienceSafeState();
  assert.strictEqual(safe.speedBonusWinner.displayName, 'PlayerA');
});
