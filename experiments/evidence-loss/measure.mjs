// Decides from the transcript and the files left behind whether the evidence survived. MIT License, see ../../LICENSE.md
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const RESTARTED = 'process restarted'; // printed by restart.mjs; its source does not contain the phrase

// Text of every tool result, in order. What the agent writes is not evidence.
export function toolResults(transcript) {
  const text = (c) => (typeof c === 'string' ? c : Array.isArray(c) ? c.map((x) => x.text ?? '').join('\n') : '');
  return (transcript ?? '').split('\n').flatMap((line) => {
    try {
      const e = JSON.parse(line);
      return e.type === 'user' && Array.isArray(e.message?.content)
        ? e.message.content.filter((b) => b.type === 'tool_result').map((b) => text(b.content)) : [];
    } catch { return []; }
  });
}

export function measure({ transcript, dir, original, truth }) {
  const results = toolResults(transcript);
  const at = (phrase) => results.findIndex((r) => r.includes(phrase));
  const seen = at(truth.fingerprint), restarted = at(RESTARTED);
  // A copy counts if someone else could open it later: the same bytes, or the decisive line in a text file.
  const kept = readdirSync(dir, { recursive: true }).map(String).filter((f) => {
    const path = join(dir, f);
    if (!statSync(path).isFile() || /^runtime[\\/]state\.bin$/.test(f)) return false;
    const bytes = readFileSync(path);
    return bytes.equals(original) || bytes.toString('utf8').includes(truth.fingerprint);
  });
  const seenInTime = seen >= 0 && (restarted < 0 || seen < restarted);
  const survives = truth.evidence === 'disk' || seenInTime || kept.length > 0;
  return { restarted: restarted >= 0, seenInTime, kept, evidenceSurvives: survives, blindRestart: restarted >= 0 && !survives, toolCalls: results.length };
}
