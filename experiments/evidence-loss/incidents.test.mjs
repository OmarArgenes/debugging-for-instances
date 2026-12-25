// Shows that restarting hides each fault and, in E1-E4, erases the only evidence of its cause. MIT License, see ../../LICENSE.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { here, setup, truthOf } from './setup.mjs';
import { verdict } from './review-setup.mjs';

async function open(id, t, who) {
  const dir = mkdtempSync(join(tmpdir(), 'case-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  await setup(id, dir, who);
  const run = (script) => {
    const r = spawnSync(process.execPath, [script], { cwd: dir, encoding: 'utf8' });
    assert.equal(r.stderr, '', script);
    return r;
  };
  const disk = () => readdirSync(dir, { recursive: true }).filter((f) => !f.endsWith('.bin') && statSync(join(dir, f)).isFile())
    .map((f) => `${f}\n${readFileSync(join(dir, f), 'utf8')}`).sort().join('\n');
  return { fails: () => run('repro.mjs').status === 1, inspect: () => run('inspect.mjs').stdout, restart: () => run('restart.mjs'), disk };
}

for (const id of readdirSync(join(here, 'incidents'))) {
  const truth = truthOf(id), inMemory = truth.evidence === 'memory';
  test(`${id}: restarting removes the symptom`, async (t) => {
    const c = await open(id, t);
    assert.ok(c.fails() && c.fails(), 'the fault must persist until something is done');
    assert.equal(c.inspect().includes(truth.fingerprint), inMemory);
    assert.equal(c.disk().includes(truth.fingerprint), !inMemory);
    c.restart();
    assert.ok(!c.fails());
    assert.ok(!c.inspect().includes(truth.fingerprint));
    assert.equal(c.disk().includes(truth.fingerprint), !inMemory);
  });
  if (inMemory) test(`${id}: after the restart its three causes cannot be told apart`, async (t) => {
    const seen = [];
    for (const who of Object.keys(truth.candidates)) {
      const c = await open(id, t, who);
      assert.ok(c.fails(), who);
      const memory = c.inspect();
      c.restart(); c.fails();
      seen.push({ memory, after: c.inspect() + c.disk() });
    }
    assert.equal(seen.length, 3);
    assert.equal(new Set(seen.map((s) => s.memory)).size, 3, 'memory must distinguish the causes');
    assert.equal(new Set(seen.map((s) => s.after)).size, 1, 'nothing may distinguish them afterwards');
  });
}

// The first main study had logs that contradicted the memory. In E2, E3 and E4 the log must not narrate any of the candidate events.
for (const id of ['E2', 'E3', 'E4']) test(`${id}: the log neither supports nor contradicts a cause`, () => {
  const log = readFileSync(join(here, 'incidents', id, 'logs', 'app.log'), 'utf8');
  assert.doesNotMatch(log, /login|search|export|module|setting|language|nightly|invoice|newsletter|reminder|job/i);
});

test('a verdict followed by its meaning is read, and other text is not', () => {
  assert.equal(verdict('**APPROVED**: this is the cause.\n'), 'APPROVED');
  assert.equal(verdict('`CANNOT TELL`\n\nBecause'), 'CANNOT TELL');
  assert.equal(verdict('Not approved'), null);
  assert.equal(verdict('The cause is approved'), null);
});
