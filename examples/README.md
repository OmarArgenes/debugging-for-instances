# DFI Examples

These examples demonstrate how to represent an evidence-driven investigation. They are not claims that DFI automatically discovers root causes.

- `sample-case.json` — machine-readable exploratory case.
- `case-v1.1.json` — fictional v1.1 record with predictions and AI ledger.
- `adaptive-probe-demo.js` — dependency-free teaching example that selects probes by expected information gain.

Run:

~~~bash
node examples/adaptive-probe-demo.js
node tools/dfi-check.mjs examples/case-v1.1.json
node --test
~~~

Security examples in this repository are intentionally limited to authorized defensive investigation.