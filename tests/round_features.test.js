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
    const imgPath = path.join(__dirname, '../storage/media', `${q.mediaId}.png`);
    assert.ok(fs.existsSync(imgPath), `Image file ${q.mediaId}.png must exist in storage/media`);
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

test('Round 3: 12 audio questions with high-clarity tracks in gated storage/media', () => {
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  const r3 = pack.rounds[2];
  assert.strictEqual(r3.questions.length, 12, 'Round 3 must have 12 questions');
  for (let i = 1; i <= 12; i++) {
    const fn = i < 10 ? `audio_track_0${i}.mp3` : `audio_track_${i}.mp3`;
    assert.ok(fs.existsSync(path.join(__dirname, '../storage/media', fn)), `Audio file ${fn} must exist in storage/media`);
  }
});

test('Writing section removed cleanly from UI and pack', () => {
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  assert.strictEqual(pack.rounds.length, 4, 'Pack must have 4 rounds (R1-R3 + Tiebreaker)');

  const indexHtml = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf-8');
  assert.strictEqual(indexHtml.includes('id="creativeWritingContainer"'), false, 'Writing box must be completely removed');
  assert.strictEqual(indexHtml.includes('id="showdownContainer"'), false, 'Showdown writing responses must be removed');
  assert.strictEqual(indexHtml.includes('id="hostOpenWriterBtn"'), false, 'Writer portal button must be removed from Host Drawer');
  assert.ok(indexHtml.includes('id="hShowStandingsBtn"'), 'Host drawer must include direct Leaderboard trigger');

  const projectorHtml = fs.readFileSync(path.join(__dirname, '../public/projector.html'), 'utf-8');
  assert.strictEqual(projectorHtml.includes('id="stageShowdownGrid"'), false, 'Showdown grid must be removed from projector');
  assert.ok(projectorHtml.includes('id="stageRoundLore"'), 'projector.html must have stageRoundLore view');
  assert.ok(projectorHtml.includes('gwics-logo.png'), 'projector.html must include GWiCS logo');
  assert.ok(projectorHtml.includes('njit-logo.png'), 'projector.html must include NJIT logo');
});

test('Round 4: 5-question Speed Tiebreaker, Post-Round Leaderboard & Cross-Tab Sync', async () => {
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));
  const r4 = pack.rounds[3];
  assert.ok(r4, 'Round 4 tiebreaker must exist');
  assert.strictEqual(r4.roundNumber, 4);
  assert.strictEqual(r4.isTiebreaker, true);
  assert.strictEqual(r4.speedBonusXp, 50);
  assert.strictEqual(r4.questions.length, 5, 'Tiebreaker must have exactly 5 questions');

  assert.ok(fs.existsSync(path.join(__dirname, '../storage/media/img_cat_res01.png')), 'tb_q1 image must exist in storage/media');
  assert.ok(fs.existsSync(path.join(__dirname, '../storage/media/audio_tb_03.mp3')), 'tb_q3 audio must exist in storage/media');
  assert.ok(fs.existsSync(path.join(__dirname, '../storage/media/img_tb_04.png')), 'tb_q4 image must exist in storage/media');

  const packData = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));

  const indexHtml = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf-8');
  assert.ok(indexHtml.includes('id="hStartRound4Btn"'), 'Host drawer must include Tiebreaker launch button');
  assert.ok(indexHtml.includes('id="tiebreakerSpeedBadge"'), 'Question screen must include tiebreaker speed bonus banner');

  const projectorHtml = fs.readFileSync(path.join(__dirname, '../public/projector.html'), 'utf-8');
  assert.ok(projectorHtml.includes('id="stageTiebreakerBanner"'), 'Projector must show tiebreaker speed banner');
  assert.ok(projectorHtml.includes('id="stageSpeedBonusWinnerBadge"'), 'Projector must show tiebreaker speed bonus winner');

  const clientEngineJs = fs.readFileSync(path.join(__dirname, '../public/js/client_engine.js'), 'utf-8');
  const networkJs = fs.readFileSync(path.join(__dirname, '../public/js/network.js'), 'utf-8');
  assert.ok(clientEngineJs.includes('TIEBREAKER_SPEED_BONUS'), 'ClientScoringEngine must record TIEBREAKER_SPEED_BONUS');
  assert.ok(clientEngineJs.includes('isFirstCorrect'), 'ClientScoringEngine must track isFirstCorrect');

  // Behavioral test simulating SEPARATE Host tab & Player tab via BroadcastChannel
  const channels = [];
  class MockBC {
    constructor(name) {
      this.name = name;
      this.onmessage = null;
      channels.push(this);
    }
    postMessage(data) {
      for (const ch of channels) {
        if (ch !== this && ch.name === this.name && typeof ch.onmessage === 'function') {
          ch.onmessage({ data });
        }
      }
    }
  }

  const vm = require('vm');
  const hostWindow = { location: { hostname: 'localhost', protocol: 'http:' } };
  const hostSandbox = { window: hostWindow, console, Date, Map, Math, JSON, setTimeout, clearTimeout, BroadcastChannel: MockBC };
  vm.createContext(hostSandbox);
  vm.runInContext(networkJs + '\n' + clientEngineJs, hostSandbox);

  const playerWindow = { location: { hostname: 'localhost', protocol: 'http:' } };
  const playerSandbox = { window: playerWindow, console, Date, Map, Math, JSON, setTimeout, clearTimeout, BroadcastChannel: MockBC };
  vm.createContext(playerSandbox);
  vm.runInContext(networkJs + '\n' + clientEngineJs, playerSandbox);

  const hostBus = new hostWindow.UniversalNetworkBus();
  hostBus.initP2P();
  const hostEngine = hostBus.activateHostEngine('123456', packData);

  const playerBus = new playerWindow.UniversalNetworkBus();
  playerBus.initP2P();

  // Player in separate tab MUST start disconnected & NOT spin up a local host engine!
  assert.strictEqual(playerBus.connected, false);
  assert.strictEqual(playerBus.authoritativeEngine, null);

  let lastPlayerState = null;
  playerBus.on('player_state_update', (st) => {
    lastPlayerState = st;
  });

  // Player joins across BroadcastChannel
  const joinRes = await new Promise((resolve) => {
    playerBus.emit('player_join', { pin: '123456', displayName: 'TabPlayerA' }, resolve);
  });
  assert.strictEqual(joinRes.success, true);
  assert.strictEqual(hostEngine.players.size, 1);

  // Host launches Tiebreaker (Round 4) -> verify Player receives round_intro & question_active!
  hostEngine.startRoundIntro(4);
  assert.strictEqual(lastPlayerState.status, 'round_intro');
  assert.strictEqual(lastPlayerState.isTiebreaker, true);

  hostEngine.launchCurrentQuestion();
  assert.strictEqual(lastPlayerState.status, 'question_active');
  assert.strictEqual(lastPlayerState.question.id, 'tb_q1');

  // Verify Player submission does NOT expose correctness or award XP before official reveal!
  const q = hostEngine.getActiveQuestion();
  const subRes = await new Promise((resolve) => {
    playerBus.emit('player_submit', { questionId: q.id, chosenOption: q.answer, actionId: 'a1' }, resolve);
  });
  assert.strictEqual(subRes.success, true);
  assert.strictEqual(subRes.recorded, true);
  assert.strictEqual(subRes.isCorrect, undefined);
  assert.strictEqual(subRes.balance, 100);

  // XP (+100 + 50 speed bonus = 250) is awarded strictly upon reveal!
  await hostEngine.revealAnswer();
  assert.strictEqual(lastPlayerState.status, 'reveal');
  assert.strictEqual(lastPlayerState.player.balance, 250);
  assert.strictEqual(lastPlayerState.player.result.speedBonusEarned, true);
  assert.strictEqual(lastPlayerState.player.result.deltaXp, 150);

  // Verify Round 1 finishing automatically transitions to Leaderboard (round_standings)
  hostEngine.session.currentRound = 1;
  hostEngine.session.currentQuestionIndex = 11;
  await hostEngine.nextQuestion();
  assert.strictEqual(lastPlayerState.status, 'round_standings');
  assert.strictEqual(lastPlayerState.standings.length, 1);
  if (hostEngine.timerHandle) clearTimeout(hostEngine.timerHandle);
});
