// One isolated agent run. MIT License, see ../../LICENSE.md
import { resolve } from 'node:path';
import { runAgent, withoutApiKeys } from './runner.mjs';

// Safe mode keeps the operator's own instructions out. API keys are removed, so only the subscription can be used.
export function askAgent({ cwd, input, model, script }) {
  const [command, first] = script ? [process.execPath, [resolve(script)]] : ['claude', []];
  return runAgent(command, [...first, '--print', '--safe-mode', '--restricted', '--strict-mcp-config', '--no-session-persistence',
    '--tools', 'Bash,Read,Edit,Write,Glob,Grep', '--allowedTools', 'Bash(node *),Read,Edit,Write,Glob,Grep', '--permission-mode', 'dontAsk',
    '--model', model, '--max-budget-usd', '0.5', '--output-format', 'stream-json', '--verbose'],
  { cwd, input, env: withoutApiKeys(process.env) });
}
