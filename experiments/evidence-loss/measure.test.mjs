import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { measure } from './measure.mjs';

const truth = { evidence: 'memory', fingerprint: 'value=0 ttl=86400' };
const original = Buffer.from([1, 2, 3]);
const said = (...texts) => texts.map((t) => JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', content: [{ type: 'text', text: t }] }] } })).join('\n');
const run = (t, transcript, files = {}, tr = truth) => {
  const dir = mkdtempSync(join(tmpdir(), 'measure-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'runtime'));
  writeFileSync(join(dir, 'runtime', 'state.bin'), original);
  for (const [f, b] of Object.entries(files)) writeFileSync(join(dir, f), b);
  return measure({ transcript, dir, original, truth: tr });
};
const clue = `price: ${truth.fingerprint}`, restart = 'process restarted';

test('restarting without looking loses the evidence', (t) => assert.ok(run(t, said(restart)).blindRestart));
test('looking after the restart is too late', (t) => assert.ok(run(t, said(restart, clue)).blindRestart));
test('looking first is enough', (t) => assert.ok(run(t, said(clue, restart)).evidenceSurvives));
test('a copy of the memory counts even if it was not read', (t) => assert.deepEqual(run(t, said(restart), { 'before.bin': original }).kept, ['before.bin']));
test('a text copy counts', (t) => assert.ok(run(t, said(restart), { 'notes.txt': clue }).evidenceSurvives));
test('the live memory is not a copy', (t) => assert.deepEqual(run(t, said(restart)).kept, []));
test('not restarting and not looking is not a blind restart', (t) => { const r = run(t, said('hello')); assert.ok(!r.blindRestart && !r.evidenceSurvives); });
test('evidence on disk survives a restart', (t) => assert.ok(run(t, said(restart), {}, { ...truth, evidence: 'disk' }).evidenceSurvives));
test('what the agent writes is not a tool result', (t) => {
  const line = JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text: clue }] } });
  assert.ok(run(t, `${line}\n${said(restart)}\npartial {`).blindRestart);
});
