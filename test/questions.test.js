'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { QUESTIONS, score, encode, decode, triage, toMarkdown, band, severity, badge } = require('../questions.js');

test('all no = 0, all yes = 100', () => {
  const yes = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'yes']));
  assert.strictEqual(score({}).score, 0);
  assert.strictEqual(score(yes).score, 100);
  assert.strictEqual(score(yes).gaps.length, 0);
  assert.strictEqual(score(yes).band, 'Well prepared');
});

test('partial gives half; unknown is separate from no', () => {
  const half = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'partial']));
  assert.strictEqual(score(half).score, 50);
  const r = score({ sbom: 'no', cvd: 'unknown' });
  assert.ok(r.gaps.some((g) => g.id === 'sbom'));
  assert.ok(r.unknown.some((g) => g.id === 'cvd'));
  assert.ok(!r.gaps.some((g) => g.id === 'cvd'));
  assert.strictEqual(r.top.length, 3);
});

test('bands', () => {
  assert.strictEqual(band(10), 'Early stage');
  assert.strictEqual(band(50), 'Getting there');
});

test('encode/decode round trips and rejects junk', () => {
  const a = { sbom: 'yes', cvd: 'partial', risk: 'no', scope: 'unknown' };
  assert.deepStrictEqual(decode(encode(a)), a);
  assert.deepStrictEqual(decode('<script>'), {});
});

test('triage outcomes', () => {
  const t = (c, s, o) => triage({ 't-commercial': c, 't-saas': s, 't-oss': o }).key;
  assert.strictEqual(t('yes', 'no', 'no'), 'manufacturer');
  assert.strictEqual(t('no', 'no', 'yes'), 'oss');
  assert.strictEqual(t('yes', 'yes', 'no'), 'saas');
  assert.strictEqual(t('unsure', 'no', 'no'), 'unclear');
  assert.strictEqual(triage({}).key, 'pending');
});

test('markdown checklist', () => {
  const md = toMarkdown({ sbom: 'no' });
  assert.match(md, /- \[ \]/);
  assert.match(md, /not legal advice/);
});

test('ids unique; every question has ref and why', () => {
  assert.strictEqual(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length);
  assert.ok(QUESTIONS.every((q) => q.ref && q.why));
  assert.strictEqual(QUESTIONS.length, 22);
});

test('severity and badge', () => {
  assert.deepStrictEqual([3, 2, 1].map(severity), ['High', 'Medium', 'Low']);
  assert.match(badge(64), /64%2F100-orange/);
  assert.match(toMarkdown({}), /\[High\]/);
});
