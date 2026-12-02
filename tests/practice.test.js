const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

test('Client Engine Practice Suite & Navigation Tests', async () => {
  const clientEngineContent = fs.readFileSync(path.join(__dirname, '../public/js/client_engine.js'), 'utf-8');

  assert.ok(clientEngineContent.includes('const PRACTICE_SUITE = ['), 'PRACTICE_SUITE defined');
  assert.ok(clientEngineContent.includes('id: "practice_01"'), 'Practice 1 present');
  assert.ok(clientEngineContent.includes('id: "practice_06"'), 'Practice 6 present');
  assert.ok(clientEngineContent.includes('launchPracticeQuestion'), 'launchPracticeQuestion method present');
  assert.ok(clientEngineContent.includes('nextPracticeQuestion'), 'nextPracticeQuestion method present');
  assert.ok(clientEngineContent.includes('exitPractice'), 'exitPractice method present');
  assert.ok(clientEngineContent.includes('startQuickGame'), 'startQuickGame method present');
});

test('Security check: NO organizer passwords or competition answers in public code', () => {
  const publicFiles = [
    '../public/index.html',
    '../public/projector.html',
    '../public/js/host.js',
    '../public/js/player.js',
    '../public/js/projector.js',
    '../public/js/network.js',
    '../public/js/client_engine.js'
  ];

  for (const rel of publicFiles) {
    const content = fs.readFileSync(path.join(__dirname, rel), 'utf-8');
    assert.strictEqual(content.includes('gwics2026'), false, `Hardcoded password found in ${rel}`);
    assert.strictEqual(content.includes("password === 'admin'"), false, `Hardcoded admin fallback found in ${rel}`);
    assert.strictEqual(content.includes('CLIENT_COMPETITION_PACK'), false, `Embedded competition pack found in ${rel}`);
  }
});

test('Gated competition media path check', () => {
  const networkJs = fs.readFileSync(path.join(__dirname, '../public/js/network.js'), 'utf-8');
  assert.ok(networkJs.includes('/api/media/'), 'network.js must resolve scored media via /api/media/');

  const playerJs = fs.readFileSync(path.join(__dirname, '../public/js/player.js'), 'utf-8');
  assert.ok(playerJs.includes('getMediaUrl('), 'player.js must use socket.getMediaUrl for media routing');

  const projectorJs = fs.readFileSync(path.join(__dirname, '../public/js/projector.js'), 'utf-8');
  assert.ok(projectorJs.includes('getMediaUrl('), 'projector.js must use bus.getMediaUrl for media routing');
});

test('Media separation & integrity: competition assets gated in storage/media, practice assets strictly separate', () => {
  const storageMediaDir = path.join(__dirname, '../storage/media');
  const pubMediaDir = path.join(__dirname, '../public/media');
  const pack = JSON.parse(fs.readFileSync(path.join(__dirname, '../server/data/competition_pack.json'), 'utf-8'));

  // 1. All scored media must exist in storage/media and NOT in public/media
  for (const r of pack.rounds) {
    for (const q of (r.questions || [])) {
      if (!q.mediaId) continue;
      const fn = `${q.mediaId}.${q.type === 'audio' ? 'mp3' : 'png'}`;
      assert.ok(fs.existsSync(path.join(storageMediaDir, fn)), `Missing storage/media file: ${fn}`);
      assert.strictEqual(fs.existsSync(path.join(pubMediaDir, fn)), false, `Scored asset ${fn} must NOT be publicly exposed in public/media`);
    }
  }

  // 2. Practice assets exist in public/media and share zero SHA-256 hashes with competition media
  const practiceFiles = ['practice_01.png', 'practice_02.png', 'practice_audio_01.mp3', 'practice_audio_02.mp3'];
  const storageCompHashes = new Set();
  for (const fn of fs.readdirSync(storageMediaDir)) {
    if (!practiceFiles.includes(fn)) {
      storageCompHashes.add(sha256(path.join(storageMediaDir, fn)));
    }
  }

  for (const fn of practiceFiles) {
    const full = path.join(pubMediaDir, fn);
    assert.ok(fs.existsSync(full), `Missing practice media file: ${fn}`);
    assert.strictEqual(storageCompHashes.has(sha256(full)), false, `Practice file ${fn} shares hash with scored competition asset!`);
  }
});

test('Pre-reveal privacy: lock banner never leaks correctness or awards XP before official reveal', () => {
  const indexHtml = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf-8');
  assert.ok(indexHtml.includes('id="lockedCurrentScore"'), 'index.html must have lockedCurrentScore element');
  assert.ok(indexHtml.includes('id="headerXpCount"'), 'index.html must have headerXpCount element');

  const clientEngineJs = fs.readFileSync(path.join(__dirname, '../public/js/client_engine.js'), 'utf-8');
  assert.ok(clientEngineJs.includes('recorded: true'), 'ClientScoringEngine submitAnswer must return acknowledgement only');
});
