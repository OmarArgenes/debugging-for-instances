# DFI Methodology

> **Version 1.1 draft.** The foundational DOI publication (v1.0) remains the citable version. Changes are listed in the [changelog](https://github.com/OmarArgenes/debugging-for-instances/blob/main/CHANGELOG.md).

## Design principle: govern claims, not the path
DFI does not prescribe which tools to call or in which order to explore. Phases may be revisited or shortened. What DFI fixes is what must be true before someone **claims a cause**, **changes a system** or **closes a case**. Those requirements are the DFI Gate below.

## Definition
Debugging for Instances (DFI) is a proposed AI-assisted, evidence-based methodology for software diagnosis and debugging. It uses falsifiable hypotheses, adaptive diagnostic tests, controlled instrumentation, observable evidence, traceability, and explicit verification to progressively reduce uncertainty about a concrete software behavior.

> **AI proposes. Evidence decides. The engineer controls.**

## Entry criteria
A DFI investigation should begin with a concrete observable problem, enough system access to collect relevant evidence, and a clear authorization boundary. Do not run the full cycle when a compiler, stack trace or specialized tool already identifies the cause unambiguously.

Record the symptom, expected behavior, actual behavior, environment, reproducibility, affected scope, constraints, and known facts.

## Phase 1 — Delimit the problem
Define what is actually observed without beginning from a presumed cause.

**Output:** a bounded problem statement.

## Phase 2 — Form hypotheses
Create candidate explanations that are testable. For each hypothesis record what evidence would support or contradict it, and whether the engineer or the AI proposed it.

**Output:** prioritized hypothesis set.

## Phase 3 — Select the next diagnostic test
Choose a test that reduces uncertainty rather than merely collecting more data. Prefer low-risk, reversible, discriminating tests. Write the predicted result under each hypothesis **before** running the test. If every hypothesis predicts the same result, the test does not discriminate.

**Output:** one justified diagnostic test and its expected interpretations.

## Phase 4 — Execute and capture evidence
Instrument only what is needed. Evidence may include console output, network traffic, runtime values, logs, traces, database records, configuration values, component state, or screenshots where visual state is material.

Restarting a service, flushing a cache or regenerating rules can restore the system and destroy the evidence at the same time. Before each action, ask two questions: can the system be put back, and will the cause still be discoverable afterwards? If the second answer is no, preserve logs and state first, in a copy that later steps cannot overwrite. `tools/dfi-keep.mjs` makes one and prints its entry for the record. If an emergency makes that impossible, record it: the case can then close as recovered, not as explained.

**Output:** evidence artifact.

## Phase 5 — Reason and update
Compare the observation with predicted outcomes. Retain, weaken, reject, refine, or split hypotheses. If evidence remains insufficient, return to Phase 3; if no hypothesis survives, return to Phase 2.

**Output:** updated uncertainty model.

## Phase 6 — Identify cause and correct minimally
**6a. Identify.** State the cause, the tests that support it and the alternatives not excluded.

**6b. Correct.** A named engineer approves the change and its rollback before it is applied. Apply the smallest justified correction. Separate cause, contributing factors, unrelated anomalies, and remediation.

**Output:** justified correction.

## Phase 7 — Verify and close
Reproduce the original path, confirm expected behavior, check relevant neighboring behavior, remove temporary instrumentation, and document the conclusion. Where it is safe, reverse the correction in a test environment and confirm that the symptom returns; this excludes spontaneous recovery.

If verification fails, roll back and return to Phase 5 with the failure as new evidence.

**Output:** closed DFI case record.

## AI ledger
When AI is used, record each material proposal: model and version, what it proposed, the engineer's decision (accepted, modified or rejected) with a reason, and, once tests allow it, whether it was correct. An AI statement is never evidence for a cause.

## Optional operating modes
- **Exploratory** — origin is unknown.
- **Validation** — test whether an assumed or documented path is true.
- **Comparative** — compare relevant states when comparison adds information.
- **Tracing** — follow evidence across components or layers.
- **Isolation** — remove variables and reduce the search space.
- **Verification** — demonstrate that a correction addresses the observed behavior.

## Closure states
Closing a record and resolving a problem are different things. A record may stop in any of these states, provided the state is the honest one.

| State | Meaning |
|---|---|
| `resolved-verified` | Cause supported, correction applied, original failing path retested successfully. |
| `corrected-unverified` | Cause supported and correction applied; retest missing. |
| `cause-identified` | Cause supported; no correction applied. |
| `recovered-cause-unknown` | The system works again; the cause is not established. |
| `partially-diagnosed` | Hypotheses were excluded or the search space reduced. |
| `unresolved` | No cause or correction is claimed. |

Only `resolved-verified` meets the full closure criteria of the foundational document. In every state, remove temporary instrumentation or document why it stays.

## DFI Gate
`tools/dfi-check.mjs` checks these rules on a v1.1 case record:

| Rule | Requirement |
|---|---|
| G0 | The record is structurally complete and uses a known state. |
| G1 | Predictions are registered before the test runs. |
| G2 | Each test **and correction** declares two separate things: whether the system can be restored (`effect`) and whether evidence of the cause can be lost (`evidenceAtRisk`). Evidence at risk is preserved first (`preservedBefore`). If that is impossible, the reason is recorded (`evidenceLossReason`) and only tests made before the loss can support a cause. |
| G3 | A cause cites recorded tests and declares the alternatives not excluded. |
| G4 | A named engineer approves the correction and its rollback before it is applied. |
| G5 | A resolved case retests the original failing path. |
| G6 | AI proposals carry a decision, a reason and, if judged, a test. |
| G7 | Each test keeps its original artifact inside the case folder, with a matching SHA-256. |

The Gate checks consistency, not truth. G7 detects an artifact that changed after its hash was recorded; it cannot detect one that was false from the start, or a record whose file and hash were both replaced. Timestamps are self-declared unless the record is committed to version control before each test. Whether the Gate improves diagnosis is an open hypothesis; see [validation](validation.md).
