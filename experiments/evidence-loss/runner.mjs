// Plans runs, starts one agent and checks that it was not billed. MIT License, see ../../LICENSE.md
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';

const TIME_LIMIT_MS = 15 * 60 * 1000;
const digest = (text) => createHash('sha256').update(text).digest('hex');

// Order and codes depend only on the seed, so a plan can be registered before it runs.
export function plan({ incidents, repeats, seed, conditions }) {
  const runs = [];
  for (const incident of incidents) for (const condition of conditions)
    for (let repeat = 1; repeat <= repeats; repeat += 1)
      runs.push({ incident, condition, repeat, code: digest(`${seed}/${incident}/${condition}/${repeat}`).slice(0, 10) });
  return runs.sort((a, b) => (a.code < b.code ? -1 : 1));
}

// Same result shape as spawnSync, without blocking the other runs.
export const runAgent = (command, args, { cwd, input, env }) => new Promise((done) => {
  const child = spawn(command, args, { cwd, env, timeout: TIME_LIMIT_MS });
  let stdout = '', stderr = '', error;
  child.stdout.setEncoding('utf8').on('data', (d) => { stdout += d; });
  child.stderr.setEncoding('utf8').on('data', (d) => { stderr += d; });
  child.stdin.on('error', () => {}); // an agent that never starts is reported by the error event
  child.on('error', (e) => { error = e; });
  child.on('close', (status) => done({ status, stdout, stderr, error }));
  child.stdin.end(input);
});

// An API key or a cloud provider would be billed per token instead of using the subscription.
export const withoutApiKeys = (env) => Object.fromEntries(Object.entries(env).filter(([k]) => !/^(ANTHROPIC_|CLAUDE_CODE_USE_)/i.test(k)));

// True only if every usage report says that extra paid usage is off and unused.
export function notBilled(transcript) {
  const reports = (transcript ?? '').split('\n').flatMap((line) => {
    try { const e = JSON.parse(line); return e.rate_limit_info ? [e.rate_limit_info] : []; } catch { return []; }
  });
  return reports.length > 0 && reports.every((i) => i.isUsingOverage === false && i.overageStatus === 'rejected');
}
