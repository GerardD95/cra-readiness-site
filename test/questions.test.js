'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { QUESTIONS, score, encode, decode } = require('../questions.js');

test('all no = 0, all yes = 100', () => {
  const yes = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'yes']));
  assert.strictEqual(score({}).score, 0);
  assert.strictEqual(score(yes).score, 100);
  assert.strictEqual(score(yes).gaps.length, 0);
});

test('partial gives half and gaps sort by weight', () => {
  const half = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'partial']));
  assert.strictEqual(score(half).score, 50);
  const r = score({});
  assert.ok(r.gaps[0].w >= r.gaps[r.gaps.length - 1].w);
});

test('encode/decode round trips and rejects junk', () => {
  const a = { sbom: 'yes', cvd: 'partial', risk: 'no' };
  assert.deepStrictEqual(decode(encode(a)), a);
  assert.deepStrictEqual(decode('<script>'), {});
});

test('question ids unique', () => {
  assert.strictEqual(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length);
});
