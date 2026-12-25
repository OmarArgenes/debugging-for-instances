# Changelog

## [Unreleased] - 1.1 draft

### Added
- DFI Gate (`tools/dfi-check.mjs`) with tests and a v1.1 example record.
- Experiment on evidence loss (`experiments/evidence-loss/`): six simulated outages, automatic measure, reviewer stage, protocol and results of 600 runs with two models.
- Theory draft in Spanish (`theory/TEORIA.md`): when to believe and when to act.
- `tools/dfi-keep.mjs`: keeps evidence before a risky action without replacing earlier copies, and prints its entry for the record.
- Predictions before tests, AI ledger, closure states and reversal test.
- Related work published since v1.0.
- Rule G7: original artifacts inside the case folder, checked by SHA-256.
- Page for academic partners. Human study protocols and materials are private until data collection ends.
- Central idea: deciding when to accept, test or reject what an AI proposes.
- Falsifiable primary hypothesis, agent-only study and protocol requirements.

### Fixed
- G2 protected evidence only in tests, so a correction could erase it unnoticed. It now covers corrections, and separates restoring the system from keeping the evidence. `evidence-destroying` and `evidencePreservedBefore` are replaced by `evidenceAtRisk` and `preservedBefore`.

### Changed
- Documentation license is CC BY 4.0 from version 1.1. The v1.0 publication keeps CC BY-NC-ND 4.0.
- Related work separates full readings from abstracts and states what is not new in DFI.
- DFI is described as governing claims rather than prescribing the investigation path.
- Phase 6 separates identification from approved correction; failed verification returns to Phase 5.
- The demo selects probes by expected information gain instead of cost alone.
- DFI-006 evidence level corrected from A to A-, following the matrix's own scale.
- The research page describes the cases as reconstructed, not reproducible.

### Privacy
- Client and site identifiers replaced in DFI-002, DFI-003 and DFI-006. Repository history was rewritten on 2026-12-23, so earlier commit hashes changed; dates, authors and messages did not.

The v1.0 schema and the foundational publication are unchanged.

## [1.0.0] - 2026-09-27

### Added
- Foundational DFI publication and DOI.
- Public research repository.
- Seven-phase operational cycle.
- Terminology and evidence model.
- Reusable case template and JSON Schema.
- Empirical validation plan.
- Educational adaptive-probe JavaScript example.
- Citation, contribution, security, conduct, and licensing documentation.

### Research status
Version 1.0 formalizes the methodology. Claims about speed, accuracy, productivity, quality, risk reduction, and reproducibility remain hypotheses pending controlled empirical validation.