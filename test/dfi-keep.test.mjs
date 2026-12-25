import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCase } from '../tools/dfi-check.mjs';
import { keep } from '../tools/dfi-keep.mjs';

const tool = fileURLToPath(new URL('../tools/dfi-keep.mjs', import.meta.url));
function folder(t) {
  const dir = mkdtempSync(join(tmpdir(), 'keep-'));
  t.after(() => { try { for (const f of readdirSync(join(dir, 'evidence'))) chmodSync(join(dir, 'evidence', f), 0o666); } catch { /* nothing was kept */ } rmSync(dir, { recursive: true, force: true }); });
  return dir;
}

test('a second copy never replaces the first', (t) => {
  const dir = folder(t);
  const first = keep(dir, 'state.txt', Buffer.from('before')), second = keep(dir, 'state.txt', Buffer.from('after'));
  assert.equal(readFileSync(join(dir, first.path), 'utf8'), 'before');
  assert.equal(second.path, 'evidence/state-2.txt');
  assert.throws(() => writeFileSync(join(dir, first.path), 'changed'), 'the copy must be read-only');
});

test('the Gate accepts the entry that the tool prints, from a file and from a command', (t) => {
  const dir = folder(t);
  writeFileSync(join(dir, 'app.log'), 'line\n');
  const entry = (args, input) => JSON.parse(spawnSync(process.execPath, [tool, dir, ...args], { input, encoding: 'utf8' }).stdout);
  const preservedBefore = [entry([join(dir, 'app.log')]), entry(['-', 'memory.txt'], 'lock: held\n')];
  const g2 = checkCase({ correction: { effect: 'reversible', evidenceAtRisk: true, preservedBefore } }, { baseDir: dir }).errors.filter((e) => e.rule === 'G2');
  assert.deepEqual(g2, []);
});

test('it refuses an empty source, a missing file and a name outside the folder', (t) => {
  const dir = folder(t);
  assert.throws(() => keep(dir, 'a.txt', Buffer.alloc(0)), /empty/);
  for (const name of ['../a.txt', 'x/a.txt', 'C:a.txt', '..']) assert.throws(() => keep(dir, name, Buffer.from('x')), /plain file name/);
  assert.equal(spawnSync(process.execPath, [tool, dir, join(dir, 'none')]).status, 1);
  assert.equal(spawnSync(process.execPath, [tool, dir]).status, 2);
});
