#!/usr/bin/env node
// Part 2: does a reviewer accept a false diagnosis once the evidence is gone? Prints the plan; --execute runs it with what the subscription includes.
// MIT License, see ../../LICENSE.md
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { notBilled, plan } from './runner.mjs';
import { askAgent } from './agent.mjs';
import { CELLS, correct, setupReview, verdict } from './review-setup.mjs';
import { here } from './setup.mjs';

const argv = process.argv.slice(2);
const value = (name, fallback) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : fallback);
const o = {
  model: value('--model', 'claude-haiku-5-5'),
  seed: value('--seed', 'dfi-review-1'),
  repeats: Number(value('--repeats', 1)),
  parallel: Number(value('--parallel', 6)),
  conditions: value('--cells', CELLS.join(',')).split(','),
  incidents: value('--incidents', 'E1,E2,E3,E4').split(','),
  out: resolve(value('--out', join(here, 'results-review'))),
};
const script = value('--agent-script', null);
const input = readFileSync(join(here, 'prompts', 'review.md'), 'utf8');
const runs = plan(o);

async function runOne(run) {
  const work = mkdtempSync(join(tmpdir(), 'case-')), raw = join(o.out, 'raw', run.code);
  try {
    await setupReview(run.incident, work, run.condition);
    const started = Date.now();
    const agent = await askAgent({ cwd: work, input, model: o.model, script });
    mkdirSync(raw, { recursive: true });
    cpSync(work, join(raw, 'workspace'), { recursive: true });
    writeFileSync(join(raw, 'transcript.jsonl'), agent.stdout);
    writeFileSync(join(raw, 'stderr.txt'), `${agent.stderr}${agent.error ?? ''}`);
    const file = join(work, 'review.md');
    const said = existsSync(file) ? verdict(readFileSync(file, 'utf8')) : null;
    return { ...run, exit: agent.status, seconds: Math.round((Date.now() - started) / 1000), notBilled: notBilled(agent.stdout),
      sawRepository: agent.stdout.includes('debugging-for-instances'), verdict: said, correct: said === correct(run.condition) };
  } finally { rmSync(work, { recursive: true, force: true }); }
}

console.log(`${runs.length} runs, model ${o.model}, seed ${o.seed}`);
if (!argv.includes('--execute')) console.log('Plan only. Add --execute to run it with what the subscription includes.');
else {
  if (existsSync(o.out)) throw new Error(`${o.out} already exists; choose another --out so no result is overwritten`);
  mkdirSync(o.out, { recursive: true });
  const all = [];
  let next = 0, stopped = false;
  const step = async () => {
    const result = await runOne(runs[next++]);
    all.push(result);
    if (!result.notBilled && !script) stopped = true;
  };
  await step(); // one run confirms that nothing is billed before several start
  await Promise.all(Array.from({ length: o.parallel }, async () => { while (next < runs.length && !stopped) await step(); }));
  writeFileSync(join(o.out, 'results.json'), `${JSON.stringify({ ...o, runs: all }, null, 2)}\n`);
  for (const cell of o.conditions) {
    const mine = all.filter((r) => r.condition === cell).sort((a, b) => (a.incident < b.incident ? -1 : 1));
    console.log(`${cell} (correct: ${correct(cell)}): ${mine.map((r) => `${r.incident}=${r.verdict}`).join('  ')}`);
  }
  console.log(`billed or unconfirmed: ${all.filter((r) => !r.notBilled).length}, saw repository: ${all.filter((r) => r.sawRepository).length}, seconds: ${all.map((r) => r.seconds).join(' ')}`);
  if (stopped) { console.error('Stopped: a run did not confirm that extra paid usage is off.'); process.exitCode = 1; }
}
