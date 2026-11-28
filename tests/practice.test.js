const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

test('Client Engine Practice Suite & Navigation Tests', async () => {
  const clientEngineContent = fs.readFileSync(path.join(__dirname, '../public/js/client_engine.js'), 'utf-8');
  
  // Verify PRACTICE_SUITE is exported
  assert.ok(clientEngineContent.includes('const PRACTICE_SUITE = ['), 'PRACTICE_SUITE defined');
  assert.ok(clientEngineContent.includes('id: "practice_01"'), 'Practice 1 present');
  assert.ok(clientEngineContent.includes('id: "practice_06"'), 'Practice 6 present');

  // Verify practice methods in ClientGameManager
  assert.ok(clientEngineContent.includes('launchPracticeQuestion'), 'launchPracticeQuestion method present');
  assert.ok(clientEngineContent.includes('nextPracticeQuestion'), 'nextPracticeQuestion method present');
  assert.ok(clientEngineContent.includes('exitPractice'), 'exitPractice method present');
  assert.ok(clientEngineContent.includes('startQuickGame'), 'startQuickGame method present');
});

test('Password security check: no organizer password in public code', () => {
  const indexHtml = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf-8');
  assert.strictEqual(indexHtml.includes('gwics2026'), false, 'gwics2026 password must NOT appear in HTML');

  const hostJs = fs.readFileSync(path.join(__dirname, '../public/js/host.js'), 'utf-8');
  assert.strictEqual(hostJs.includes('(Default is gwics2026)'), false, 'password disclosure must be removed from error messages');
});

test('Image relative path check', () => {
  const playerJs = fs.readFileSync(path.join(__dirname, '../public/js/player.js'), 'utf-8');
  assert.ok(playerJs.includes('./media/'), 'player.js must load media via ./media/');
  assert.strictEqual(playerJs.includes('/api/media/'), false, 'player.js must not load from /api/media/');

  const projectorJs = fs.readFileSync(path.join(__dirname, '../public/js/projector.js'), 'utf-8');
  assert.ok(projectorJs.includes('./media/'), 'projector.js must load media via ./media/');
});

test('Audio track integrity check: All round 3 audio files exist in media and public/media', () => {
  const mediaDir = path.join(__dirname, '../media');
  const pubMediaDir = path.join(__dirname, '../public/media');

  for (let i = 1; i <= 12; i++) {
    const fn = i < 10 ? `audio_track_0${i}.mp3` : `audio_track_${i}.mp3`;
    assert.ok(fs.existsSync(path.join(mediaDir, fn)), `Missing root media file: ${fn}`);
    assert.ok(fs.existsSync(path.join(pubMediaDir, fn)), `Missing public/media file: ${fn}`);
    const size = fs.statSync(path.join(pubMediaDir, fn)).size;
    assert.ok(size > 10000, `Audio file ${fn} too small: ${size} bytes`);
  }
});

test('Score display and immediate crediting check', () => {
  const indexHtml = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf-8');
  assert.ok(indexHtml.includes('id="lockedCurrentScore"'), 'index.html must have lockedCurrentScore element');
  assert.ok(indexHtml.includes('id="lockedScoreFeedback"'), 'index.html must have lockedScoreFeedback element');
  assert.ok(indexHtml.includes('id="headerXpCount"'), 'index.html must have headerXpCount element');

  const playerJs = fs.readFileSync(path.join(__dirname, '../public/js/player.js'), 'utf-8');
  assert.ok(playerJs.includes('showLockConfirmation'), 'player.js must define showLockConfirmation');
  assert.ok(playerJs.includes('updateHeaderXp(res.balance)'), 'player.js must update header XP immediately on submit');

  const clientEngineJs = fs.readFileSync(path.join(__dirname, '../public/js/client_engine.js'), 'utf-8');
  assert.ok(clientEngineJs.includes('deltaXp: 100'), 'ClientScoringEngine must credit 100 deltaXp upon submission');
  assert.ok(clientEngineJs.includes('balance: newBalance'), 'ClientScoringEngine must return newBalance upon submission');
});
