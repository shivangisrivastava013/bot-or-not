// tests/validation.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const validation = require('../server/validation');

test('Validation Tests', async (t) => {
  const packPath = path.join(__dirname, '..', 'server', 'data', 'competition_pack.json');
  const rawPack = fs.readFileSync(packPath, 'utf-8');
  const pack = JSON.parse(rawPack);

  await t.test('Validates default competition pack successfully', () => {
    const res = validation.validatePack(pack);
    assert.strictEqual(res.valid, true, `Validation failed: ${res.errors.join(', ')}`);
    assert.strictEqual(res.errors.length, 0);
  });

  await t.test('Detects missing required fields in defective pack', () => {
    const badPack = {
      id: 'bad_pack',
      rounds: [
        { roundNumber: 1, title: 'Incomplete Round', questions: [] }
      ]
    };
    const res = validation.validatePack(badPack);
    assert.strictEqual(res.valid, false);
    assert.ok(res.errors.length > 0);
  });
});
