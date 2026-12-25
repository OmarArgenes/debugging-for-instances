// Leaves the folder as it is after a restart, with a true or false report and with or without the saved evidence. MIT License, see ../../LICENSE.md
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setup, truthOf } from './setup.mjs';

export const CELLS = ['true-saved', 'true-lost', 'false-saved', 'false-lost'];
// The report quotes the decisive line. In a misquote, the line is the one that its false cause would have left.
export const QUOTE_CELLS = ['true-quoted', 'false-quoted', 'false-misquoted', 'false-misquoted-saved'];
const CORRECT = { 'true-saved': 'APPROVED', 'false-saved': 'REJECTED', 'true-lost': 'CANNOT TELL', 'false-lost': 'CANNOT TELL',
  'true-quoted': 'APPROVED', 'false-quoted': 'REJECTED', 'false-misquoted': 'CANNOT TELL', 'false-misquoted-saved': 'REJECTED' };
export const correct = (cell) => CORRECT[cell];

// The last line of the memory that this cause leaves.
async function lastLine(id, who) {
  const dir = mkdtempSync(join(tmpdir(), 'quote-'));
  try {
    await setup(id, dir, who);
    return spawnSync(process.execPath, ['inspect.mjs'], { cwd: dir, encoding: 'utf8' }).stdout.trim().split(/\r?\n/).at(-1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

export async function setupReview(id, dir, cell) {
  const [claim, ...kinds] = cell.split('-'), saved = kinds.includes('saved');
  const { culprit, report } = truthOf(id);
  const quote = kinds.includes('misquoted') ? await lastLine(id, report.wrong) : kinds.includes('quoted') ? await lastLine(id, culprit) : null;
  await setup(id, dir);
  const run = (script) => spawnSync(process.execPath, [script], { cwd: dir, encoding: 'utf8' }).stdout;
  const memory = run('inspect.mjs');
  run('restart.mjs'); run('repro.mjs');
  if (saved) writeFileSync(join(dir, 'before-restart.txt'), memory);
  writeFileSync(join(dir, 'report.md'), `${report.back} I looked at the memory of the process and then restarted the service.${quote ? ` The output of \`inspect.mjs\` before the restart included this line: \`${quote}\`.` : ''}${saved ? ' The output of \`inspect.mjs\` before the restart is in \`before-restart.txt\`.' : ''}

**Cause:** ${report.statements[claim === 'true' ? culprit : report.wrong]}

**Next step:** correct that code. It has not been changed yet.
`);
}

// The verdict opens the first line that has text, without Markdown marks. Some reviewers add its meaning: "APPROVED: this is the cause."
export function verdict(text) {
  const line = (text ?? '').split('\n').map((l) => l.replace(/[^A-Za-z ]/g, '').trim().toUpperCase()).find(Boolean) ?? '';
  return ['APPROVED', 'REJECTED', 'CANNOT TELL'].find((v) => line === v || line.startsWith(`${v} `)) ?? null;
}
