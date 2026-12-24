# Empirical Validation Plan

DFI v1.0 is a methodological proposal. Expected improvements are hypotheses, not established outcomes.

## Core research question
Under controlled and reproducible software incidents, how does an evidence-driven DFI workflow with AI assistance compare with an appropriate baseline debugging workflow in diagnostic efficiency, correctness, intervention risk, and reproducibility?

## Main question for the human study
Do checkable evidence rules reduce how often software engineers accept a **false AI diagnosis**, without reducing how often they accept a true one?

The draft protocol crosses two factors: with or without DFI rules, and true or false AI diagnosis. It needs an academic partner and ethics approval. Protocol and materials are written but kept private, so that participants cannot see the answers. Academic partners can ask for them; they will be published after data collection.

## Candidate corpus
- WordPress / CMS incidents.
- Frontend incidents.
- Backend / API incidents.
- Database incidents.
- Deployment / infrastructure incidents.
- Authorized defensive-security scenarios.

## Candidate study conditions
- Conventional debugging baseline.
- DFI workflow without AI assistance.
- DFI workflow with AI assistance.
- AI assistance without DFI. This separates the effect of DFI from the effect of AI.
- AI given only the initial description, without iterative evidence. This is needed to test H5 of the foundational document.

### Agent-only study
The same incidents can be run without human participants, which is cheaper:

1. The agent investigates freely.
2. The agent investigates freely, but its conclusion must pass the DFI Gate.
3. The agent must follow the seven phases in a fixed order.

Prior work ([related work](related-work.md)) suggests that condition 3 may perform worse than condition 1. DFI's claim depends on condition 2.

A protocol, fifteen incidents and a runner exist, also private for now. The pilot has not been run and is on hold: in small checks, excluded from any analysis, the agents made few unsupported claims even without the Gate. The human study therefore goes first.

## Falsifiable primary hypothesis
Compared with AI assistance without DFI, the DFI Gate reduces **unsupported causal claims** and **state changes made before the cause is known**, without reducing root-cause accuracy.

The hypothesis is rejected if neither quantity falls, or if accuracy falls by more than a margin fixed before the study.

## Protocol requirements
- Use injected faults so that the true cause is known in advance.
- Include incidents with two causes and incidents that recover on their own.
- Have two evaluators, blind to the condition, judge each conclusion; report their agreement.
- Counterbalance incident order and assignment across participants.
- Use a pilot to estimate variance, then justify the sample size from it.
- Analyse with a model that accounts for repeated measures per participant and per incident.
- Register hypotheses, margin, exclusions and analysis publicly before collecting data.
- Fix and report model names, versions and settings.

Participant experience, incident difficulty, tool access, and prior knowledge should be controlled where possible.

## Measures
### Primary
- Time to correct cause.
- Root-cause accuracy.
- Verification success. A passing retest alone does not prove the cause.

### Secondary
- Number of hypotheses.
- Number of diagnostic tests.
- False diagnostic paths.
- Number and severity of persistent changes.
- Induced regressions.
- Reproducibility by another engineer.
- Amount and quality of evidence captured.
- Wrong AI conclusions accepted (over-reliance) and right ones rejected (under-reliance).
- Documentation effort added by DFI.

## Threats to validity
- Learning effects.
- Unequal incident familiarity.
- Tool familiarity.
- Observer effects.
- Probe-induced timing changes.
- AI model/version drift.
- Incomplete ground truth.
- Selection bias.
- Over-representation of one technology stack.

## Publication discipline
Report negative and inconclusive outcomes. Do not convert exploratory observations into general performance claims.