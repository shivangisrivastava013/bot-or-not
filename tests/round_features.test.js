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
