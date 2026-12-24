import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkCase } from '../tools/dfi-check.mjs';

const base = () => ({ ...JSON.parse(readFileSync(new URL('../examples/case-v1.1.json', import.meta.url))), recordType: 'prospective' });
const rules = (c) => checkCase(c).errors.map((e) => e.rule);

test('a complete prospective record passes', () => assert.deepEqual(checkCase(base()).errors, []));

const cases = [
  ['G0', 'unknown status', (c) => { c.status = 'done'; }],
  ['G1', 'prediction registered after execution', (c) => { c.tests[0].registeredAt = '2026-01-10T10:00:00Z'; }],
  ['G1', 'missing registration time', (c) => { delete c.tests[0].registeredAt; }],
  ['G2', 'evidence destroyed without preservation', (c) => { Object.assign(c.tests[1], { effect: 'evidence-destroying', approvedBy: 'engineer' }); }],
  ['G3', 'AI statement cited as evidence', (c) => { c.conclusion.evidence = ['A1']; }],
  ['G3', 'cause claimed after mere recovery', (c) => { c.status = 'recovered-cause-unknown'; }],
  ['G4', 'unapproved correction', (c) => { delete c.correction.approvedBy; }],
  ['G5', 'original path not retested', (c) => { c.verification.originalPathRetested = false; }],
  ['G6', 'AI used without ledger', (c) => { c.aiLedger = []; }],
  ['G6', 'AI outcome judged without a test', (c) => { c.aiLedger[0].evidence = []; }],
];
for (const [rule, name, mutate] of cases) test(`${rule}: ${name}`, () => {
  const c = base(); mutate(c); assert.ok(rules(c).includes(rule), JSON.stringify(checkCase(c).errors));
});

const baseDir = fileURLToPath(new URL('../examples/', import.meta.url));
const g7 = (mutate) => {
  const c = base(); mutate(c.tests[0]);
  return checkCase(c, { baseDir }).errors.filter((e) => e.rule === 'G7').map((e) => e.msg).join();
};
test('G7: unchanged original artifacts pass', () => assert.equal(g7(() => {}), ''));
test('G7: missing artifact list', () => assert.match(g7((t) => { delete t.artifacts; }), /preserves no original/));
test('G7: altered artifact', () => assert.match(g7((t) => { t.artifacts[0].sha256 = '0'.repeat(64); }), /does not match/));
test('G7: absent file', () => assert.match(g7((t) => { t.artifacts[0].path = 'evidence/none.txt'; }), /cannot be read/));
test('G7: file outside the case folder', () => assert.match(g7((t) => { t.artifacts[0].path = '../README.md'; }), /outside/));
test('G7: reconstructed records only warn', () => {
  const c = base(); c.recordType = 'reconstructed'; delete c.tests[0].artifacts;
  assert.ok(checkCase(c, { baseDir }).valid);
});

test('an honest unresolved case passes', () => {
  const c = base(); c.status = 'unresolved';
  delete c.conclusion; delete c.correction; delete c.verification;
  assert.deepEqual(rules(c), []);
});
test('missing reversal test warns but does not fail', () => {
  const c = base(); delete c.verification.reversalTest; const r = checkCase(c);
  assert.ok(r.valid && r.warnings.some((w) => w.rule === 'G5'));
});
test('metrics expose over-reliance', () => {
  const c = base();
  assert.equal(checkCase(c).metrics.minutesToCause, 24);
  assert.equal(checkCase(c).metrics.wrongProposalsAccepted, 0); // a wrong hypothesis accepted for testing is fine
  c.aiLedger[1].decision = 'accepted'; // a wrong correction accepted is not
  assert.equal(checkCase(c).metrics.wrongProposalsAccepted, 1);
});
