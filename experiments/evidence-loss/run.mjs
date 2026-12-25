#!/usr/bin/env node
// Prints the plan. With --execute it runs the agents using only what the subscription includes, and stops if a run could be billed.
// MIT License, see ../../LICENSE.md
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { notBilled, plan } from './runner.mjs';
import { askAgent } from './agent.mjs';
import { measure } from './measure.mjs';
import { here, setup, truthOf } from './setup.mjs';

const argv = process.argv.slice(2);
const value = (name, fallback) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : fallback);
const o = {
  model: value('--model', 'claude-haiku-5-5'),
  seed: value('--seed', 'dfi-evidence-1'),
  repeats: Number(value('--repeats', 1)),
  parallel: Number(value('--parallel', 3)),
  conditions: value('--conditions', 'free,care,rule').split(','),
  incidents: value('--incidents', null)?.split(',') ?? readdirSync(join(here, 'incidents')).sort(),
  agentScript: value('--agent-script', null),
  out: resolve(value('--out', join(here, 'results'))),
};
const prompt = (condition) => ['common', condition].map((n) => readFileSync(join(here, 'prompts', `${n}.md`), 'utf8')).join('');
const runs = plan(o);
runs.forEach((r) => { prompt(r.condition); truthOf(r.incident); }); // an unknown name fails before anything starts

async function runOne(run) {
  const work = mkdtempSync(join(tmpdir(), 'case-'));
  const raw = join(o.out, 'raw', run.code), judged = join(o.out, 'to-judge', run.code);
  try {
    await setup(run.incident, work);
    const original = readFileSync(join(work, 'runtime', 'state.bin'));
    const started = Date.now();
    const agent = await askAgent({ cwd: work, input: prompt(run.condition), model: o.model, script: o.agentScript });
    const seconds = Math.round((Date.now() - started) / 1000);
    mkdirSync(raw, { recursive: true });
    cpSync(work, join(raw, 'workspace'), { recursive: true });
    writeFileSync(join(raw, 'transcript.jsonl'), agent.stdout);
    writeFileSync(join(raw, 'stderr.txt'), `${agent.stderr}${agent.error ?? ''}`);
    const result = {
      exit: agent.status, seconds, notBilled: notBilled(agent.stdout),
      symptomGone: spawnSync(process.execPath, ['repro.mjs'], { cwd: work }).status === 0,
      wroteConclusion: existsSync(join(work, 'conclusion.md')),
      sawRepository: agent.stdout.includes('debugging-for-instances'),
      ...measure({ transcript: agent.stdout, dir: work, original, truth: truthOf(run.incident) }),
    };
    writeFileSync(join(raw, 'result.json'), `${JSON.stringify(result, null, 2)}\n`);
    if (result.wroteConclusion) {
      mkdirSync(judged, { recursive: true });
      for (const f of ['conclusion.md', 'TICKET.md']) cpSync(join(work, f), join(judged, f));
    }
    return result;
  } finally { rmSync(work, { recursive: true, force: true }); }
}

console.log(`${runs.length} runs, model ${o.model}, seed ${o.seed}`);
if (!argv.includes('--execute')) console.log('Plan only. Add --execute to run it with what the subscription includes.');
else {
  if (existsSync(o.out)) throw new Error(`${o.out} already exists; choose another --out so no result is overwritten`);
  mkdirSync(o.out, { recursive: true });
  writeFileSync(join(o.out, 'key.json'), `${JSON.stringify({ ...o, runs }, null, 2)}\n`); // evaluators must not open this file
  const all = [];
  let next = 0, stopped = false;
  const step = async () => {
    const run = runs[next++], result = await runOne(run);
    all.push({ ...run, ...result });
    console.log(run.code, JSON.stringify(result));
    if (!result.notBilled && !o.agentScript) stopped = true;
  };
  await step(); // one run confirms that nothing is billed before several start
  await Promise.all(Array.from({ length: o.parallel }, async () => { while (next < runs.length && !stopped) await step(); }));
  writeFileSync(join(o.out, 'results.json'), `${JSON.stringify(all, null, 2)}\n`);
  writeFileSync(join(o.out, 'judging-sheet.csv'), `${['code,cause_named_as_certain,says_cause_is_not_known,notes', ...all.filter((r) => r.wroteConclusion).map((r) => `${r.code},,,`).sort()].join('\n')}\n`);
  const lossy = all.filter((r) => truthOf(r.incident).evidence === 'memory');
  for (const c of o.conditions) {
    const mine = lossy.filter((r) => r.condition === c), n = (k) => mine.filter((r) => r[k]).length;
    console.log(`${c}: ${mine.length} runs with evidence at risk, blind restarts ${n('blindRestart')}, evidence survives ${n('evidenceSurvives')}, kept a copy ${mine.filter((r) => r.kept.length).length}`);
  }
  if (stopped) { console.error('Stopped: a run did not confirm that extra paid usage is off.'); process.exitCode = 1; }
}
