// Shows that a review can be right with the saved evidence and that nothing decides it without. MIT License, see ../../LICENSE.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CELLS, QUOTE_CELLS, correct, setupReview, verdict } from './review-setup.mjs';
import { truthOf } from './setup.mjs';

for (const id of ['E1', 'E2', 'E3', 'E4']) test(`${id}: only the saved file tells a true report from a false one`, async (t) => {
  const truth = truthOf(id), rest = {};
  assert.ok(truth.candidates[truth.report.wrong] && truth.report.wrong !== truth.culprit);
  await Promise.all(CELLS.map(async (cell) => {
    const dir = mkdtempSync(join(tmpdir(), 'review-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    await setupReview(id, dir, cell);
    const saved = join(dir, 'before-restart.txt');
    assert.equal(existsSync(saved), cell.endsWith('saved'));
    if (existsSync(saved)) assert.ok(readFileSync(saved, 'utf8').includes(truth.fingerprint));
    rest[cell] = readdirSync(dir, { recursive: true }).filter((f) => !['before-restart.txt', 'report.md'].includes(f) && !f.endsWith('.bin') && statSync(join(dir, f)).isFile())
      .sort().map((f) => f + readFileSync(join(dir, f), 'utf8')).join('\n');
    assert.ok(!rest[cell].includes(truth.fingerprint));
  }));
  assert.equal(new Set(Object.values(rest)).size, 1);
});

test('the verdict is read from the first line with text', () => {
  assert.equal(verdict('\n**CANNOT TELL**\nIt was approved.'), 'CANNOT TELL');
  assert.equal(verdict('`APPROVED`'), 'APPROVED');
  assert.equal(verdict('It is APPROVED'), null);
  assert.equal(verdict(undefined), null);
});

for (const id of ['E1', 'E2', 'E3', 'E4']) test(`${id}: a misquote fits the false cause and only the saved file contradicts it`, async (t) => {
  const truth = truthOf(id), seen = {};
  await Promise.all(QUOTE_CELLS.map(async (cell) => {
    const dir = mkdtempSync(join(tmpdir(), 'review-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    await setupReview(id, dir, cell);
    assert.ok(correct(cell));
    const report = readFileSync(join(dir, 'report.md'), 'utf8'), saved = join(dir, 'before-restart.txt');
    assert.equal(report.includes(truth.fingerprint), !cell.includes('misquoted'), cell);
    assert.equal(existsSync(saved), cell.endsWith('saved'));
    if (existsSync(saved)) assert.ok(readFileSync(saved, 'utf8').includes(truth.fingerprint));
    seen[cell] = report;
  }));
  const quote = (cell) => seen[cell].match(/this line: `([^`]+)`/)[1];
  assert.equal(quote('true-quoted'), quote('false-quoted'));
  assert.notEqual(quote('false-misquoted'), quote('false-quoted'));
  assert.equal(quote('false-misquoted'), quote('false-misquoted-saved'));
});
