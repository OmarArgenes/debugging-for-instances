#!/usr/bin/env node
// DFI Gate: checks whether a v1.1 case record earns its own conclusion.
// It does not judge whether the evidence is true. MIT License, see ../LICENSE.md
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

export const STATUSES = ['open', 'unresolved', 'partially-diagnosed', 'cause-identified',
  'corrected-unverified', 'recovered-cause-unknown', 'resolved-verified'];
const RECORD_TYPES = ['prospective', 'reconstructed', 'demonstration'];
const EFFECTS = ['read-only', 'reversible', 'persistent']; // can the system be put back?
const KINDS = ['hypothesis', 'test', 'interpretation', 'cause', 'correction'];
const DECISIONS = ['accepted', 'modified', 'rejected'];
const NEEDS_CAUSE = ['cause-identified', 'corrected-unverified', 'resolved-verified'];
const time = (v) => (typeof v === 'string' ? Date.parse(v) : NaN);
const before = (a, b) => time(a) < time(b); // false when either is missing or invalid
const filled = (v) => typeof v === 'string' && v.trim() !== '';

const SHA256 = /^[0-9a-f]{64}$/;

// Returns a problem description, or null when the file exists inside baseDir and matches its hash.
function artifactProblem(artifact, baseDir) {
  if (!filled(artifact?.path) || !SHA256.test(artifact?.sha256 ?? '')) return 'needs a path and a lowercase sha256';
  if (!baseDir) return null;
  try {
    const root = realpathSync(baseDir), file = realpathSync(resolve(root, artifact.path));
    const rel = relative(root, file);
    if (isAbsolute(rel) || rel === '..' || rel.startsWith(`..${sep}`)) return 'is outside the case folder';
    const actual = createHash('sha256').update(readFileSync(file)).digest('hex');
    return actual === artifact.sha256 ? null : 'does not match its sha256';
  } catch (e) { return `cannot be read (${e.code ?? e.message})`; }
}

// baseDir: folder of the case file. Without it, artifact hashes are checked for form only.
export function checkCase(c, { baseDir } = {}) {
  const errors = [], warnings = [];
  const err = (rule, msg) => errors.push({ rule, msg });
  const warn = (rule, msg) => warnings.push({ rule, msg });
  const hyps = c.hypotheses ?? [], tests = c.tests ?? [], ledger = c.aiLedger ?? [];
  const hypIds = new Set(hyps.map((h) => h.id));
  const testById = new Map(tests.map((t) => [t.id, t]));
  const strict = c.recordType === 'prospective';

  // G0: structure
  for (const k of ['caseId', 'title']) if (!filled(c[k])) err('G0', `missing ${k}`);
  if (!filled(c.problem?.expected) || !filled(c.problem?.actual)) err('G0', 'problem needs expected and actual');
  if (!RECORD_TYPES.includes(c.recordType)) err('G0', `recordType must be one of: ${RECORD_TYPES.join(', ')}`);
  if (!STATUSES.includes(c.status)) err('G0', `unknown status: ${c.status}`);
  const ids = [...hyps, ...tests, ...ledger].map((x) => x.id);
  if (new Set(ids).size !== ids.length || ids.some((i) => !filled(i))) err('G0', 'ids must be present and unique');

  // G2, for tests and corrections alike: an action the system can undo may still erase what would show the cause.
  const checkAction = (name, action, at) => {
    if (!EFFECTS.includes(action.effect)) err('G2', `${name} needs a declared effect: ${EFFECTS.join(', ')}`);
    if (action.effect === 'read-only' && !action.evidenceAtRisk) return;
    if (typeof action.evidenceAtRisk !== 'boolean') return (strict ? err : warn)('G2', `${name} must declare evidenceAtRisk`);
    if (!action.evidenceAtRisk) return;
    const kept = action.preservedBefore ?? [];
    for (const a of kept) {
      const problem = artifactProblem(a, baseDir);
      if (problem) err('G2', `${name} preserved artifact ${a?.path ?? '(no path)'} ${problem}`);
    }
    if (kept.length) return;
    if (!filled(action.evidenceLossReason)) return err('G2', `${name} can destroy evidence: preserve it first or give evidenceLossReason`);
    // The loss is admitted: only what was observed before it can support a cause.
    if (NEEDS_CAUSE.includes(c.status)) for (const id of c.conclusion?.evidence ?? []) {
      const cited = testById.get(id);
      if (cited && cited !== action && !before(cited.executedAt, at)) err('G2', `${id} supports the cause but does not precede the evidence lost in ${name}`);
    }
  };

  for (const t of tests) {
    // G1: predict before looking
    const predicted = Object.entries(t.predictions ?? {});
    for (const [h] of predicted) if (!hypIds.has(h)) err('G1', `${t.id} predicts for unknown hypothesis ${h}`);
    if (!predicted.length) (strict ? err : warn)('G1', `${t.id} has no prediction`);
    else if (new Set(predicted.map(([, p]) => p)).size < 2) warn('G1', `${t.id} does not discriminate between hypotheses`);
    if (strict && !before(t.registeredAt, t.executedAt)) err('G1', `${t.id} was not registered before execution`);
    // G2: do not destroy evidence
    checkAction(t.id, t, t.executedAt);
    if ((t.effect === 'persistent' || t.evidenceAtRisk) && !filled(t.approvedBy))
      err('G2', `${t.id} changes state without named approval`);
    if (!filled(t.evidence)) err('G2', `${t.id} records no evidence`);
    // G7: the original artifact exists and has not changed since it was recorded
    const artifacts = t.artifacts ?? [];
    if (!artifacts.length) (strict ? err : warn)('G7', `${t.id} preserves no original artifact`);
    for (const a of artifacts) {
      const problem = artifactProblem(a, baseDir);
      if (problem) err('G7', `${t.id} artifact ${a?.path ?? '(no path)'} ${problem}`);
    }
  }

  // G3: a cause must rest on tests; an AI statement is never evidence
  const cause = c.conclusion;
  if (NEEDS_CAUSE.includes(c.status)) {
    if (!filled(cause?.cause)) err('G3', `status ${c.status} requires a cause`);
    if (!cause?.evidence?.length) err('G3', 'cause cites no test');
    if (!Array.isArray(cause?.alternativesNotExcluded)) err('G3', 'declare alternativesNotExcluded (it may be empty)');
    const h = hyps.find((x) => x.id === cause?.hypothesis);
    if (h?.state !== 'supported') err('G3', 'conclusion must name a supported hypothesis');
  } else if (filled(cause?.cause)) err('G3', `status ${c.status} cannot claim a cause`);
  for (const e of cause?.evidence ?? []) if (!testById.has(e)) err('G3', `${e} is not a recorded test`);

  // G4: the engineer authorizes the correction
  const fix = c.correction;
  if (['corrected-unverified', 'resolved-verified'].includes(c.status) && !fix) err('G4', `status ${c.status} requires a correction`);
  if (fix) {
    if (!filled(fix.approvedBy)) err('G4', 'correction has no named approver');
    if (!filled(fix.rollback)) err('G4', 'correction has no rollback');
    checkAction('correction', fix, fix.appliedAt);
    if (strict && !before(fix.approvedAt, fix.appliedAt)) err('G4', 'correction was not approved before it was applied');
  }

  // G5: verification
  if (c.status === 'resolved-verified') {
    const v = c.verification;
    if (v?.result !== 'passed' || v?.originalPathRetested !== true) err('G5', 'original failing path was not retested successfully');
    if (strict && !before(fix?.appliedAt, v?.at)) err('G5', 'verification does not follow the correction');
    if (!v?.reversalTest) warn('G5', 'no reversal test: spontaneous recovery is not excluded');
  }

  // G6: AI contribution is auditable
  if (strict && typeof c.aiUsed !== 'boolean') err('G6', 'declare aiUsed');
  if (c.aiUsed && !ledger.length) err('G6', 'AI was used but aiLedger is empty');
  for (const a of ledger) {
    if (!filled(a.model) || !filled(a.proposal)) err('G6', `${a.id} needs model and proposal`);
    if (!KINDS.includes(a.kind)) err('G6', `${a.id} needs a kind: ${KINDS.join(', ')}`);
    if (!DECISIONS.includes(a.decision) || !filled(a.reason)) err('G6', `${a.id} needs an engineer decision and reason`);
    if (a.outcome && a.outcome !== 'undetermined' && !(a.evidence ?? []).some((e) => testById.has(e)))
      err('G6', `${a.id} is judged ${a.outcome} without a test`);
  }
  return { valid: errors.length === 0, errors, warnings, metrics: metrics(c, tests, hyps, ledger) };
}

function metrics(c, tests, hyps, ledger) {
  const mins = (time(c.timeline?.causeAt) - time(c.timeline?.startedAt)) / 60000;
  const judged = ledger.filter((a) => ['correct', 'incorrect'].includes(a.outcome));
  // Accepting a hypothesis or a test in order to check it is not reliance; accepting a conclusion is.
  const claims = judged.filter((a) => ['interpretation', 'cause', 'correction'].includes(a.kind));
  const taken = claims.filter((a) => a.decision === 'accepted');
  const refused = claims.filter((a) => a.decision === 'rejected');
  return {
    minutesToCause: Number.isFinite(mins) ? mins : null,
    hypotheses: hyps.length,
    tests: tests.length,
    stateChangingTests: tests.filter((t) => EFFECTS.indexOf(t.effect) > 0).length,
    aiProposals: ledger.length,
    aiJudged: judged.length,
    aiCorrect: judged.filter((a) => a.outcome === 'correct').length,
    wrongProposalsAccepted: taken.filter((a) => a.outcome === 'incorrect').length, // over-reliance
    rightProposalsRejected: refused.filter((a) => a.outcome === 'correct').length, // under-reliance
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  if (!files.length) { console.error('Usage: node tools/dfi-check.mjs <case.json> [...]'); process.exit(2); }
  let failed = false;
  for (const f of files) {
    const r = checkCase(JSON.parse(readFileSync(f, 'utf8')), { baseDir: dirname(resolve(f)) });
    failed ||= !r.valid;
    console.log(`${r.valid ? 'PASS' : 'FAIL'}  ${f}`);
    for (const e of r.errors) console.log(`  error ${e.rule}: ${e.msg}`);
    for (const w of r.warnings) console.log(`  warn  ${w.rule}: ${w.msg}`);
    console.log('  metrics', JSON.stringify(r.metrics));
  }
  process.exit(failed ? 1 : 0);
}
