# Debugging for Instances (DFI)

**Evidence-based decisions about what an AI proposes**

**English** · [Español](README.es.md)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.22986103.svg)](https://doi.org/10.5281/zenodo.22986103) [![ORCID](https://img.shields.io/badge/ORCID-0009--0009--7371--1384-A6CE39?logo=orcid&logoColor=white)](https://orcid.org/0009-0009-7371-1384) ![Version](https://img.shields.io/badge/version-1.0-0b6fa4) ![Status](https://img.shields.io/badge/status-foundational%20publication-2f855a)

**Debugging for Instances (DFI)** is a proposed evidence-based methodology for AI-assisted software diagnosis and debugging.

> **Core principle:** AI proposes. Evidence decides. The engineer controls.

DFI helps an engineer decide when to accept, test or reject what an AI proposes, **before acting on it**. It is developed and tested first in software diagnosis. Whether it works elsewhere is unknown.

DFI structures an investigation around falsifiable hypotheses, adaptive diagnostic tests, controlled instrumentation, observable evidence, iterative reasoning, minimal-risk correction, and explicit verification.

## Canonical publication

- **Foundational document:** [Zenodo record](https://zenodo.org/records/22986103)
- **DOI:** [10.5281/zenodo.22986103](https://doi.org/10.5281/zenodo.22986103)
- **Author:** Omar Argenes Quispe
- **ORCID:** [0009-0009-7371-1384](https://orcid.org/0009-0009-7371-1384)
- **Version:** 1.0
- **Publication date:** 2026-09-27

## What DFI is

DFI is not limited to comparing a working and a failing instance. Comparison is only one diagnostic mode. An **instance** is a concrete, observable manifestation of a state or behavior under investigation: a UI element, request, session, plugin, configuration, query, record, runtime execution, service, container, or another observable state.

DFI can operate in exploratory, validation, comparative, tracing, isolation, and verification modes.

## Seven-phase cycle

1. **Delimit the problem** — define the observable symptom, environment, scope, and constraints.
2. **Form hypotheses** — express candidate explanations that can be tested.
3. **Select the diagnostic test** — choose the next probe with the greatest useful diagnostic value.
4. **Execute and capture evidence** — instrument minimally and record what the system actually does.
5. **Reason and update** — reject, weaken, refine, or prioritize hypotheses using the evidence.
6. **Identify cause and correct minimally** — apply the smallest justified intervention.
7. **Verify and close** — reproduce the expected behavior, check regressions, and remove temporary instrumentation.

Read the operational specification in [docs/methodology.md](docs/methodology.md).

## Scope

| Surface | Typical evidence |
|---|---|
| WordPress / CMS | hooks, options, roles, plugin state, PHP runtime, database records |
| Frontend | DOM, component state, routes, browser console, network traffic |
| Angular / React / Vue | services, guards, signals/hooks, stores, rendering state |
| Backend / APIs | middleware, authentication, services, logs, traces, responses |
| Databases | queries, constraints, RLS, indexes, locks, records |
| DevOps / SRE | processes, deployments, containers, network, configuration |
| Defensive security | integrity, permissions, persistence indicators, authorized logs and traffic |

## Research status

DFI v1.0 is a **foundational methodological proposal**. Expected improvements in diagnosis time, precision, productivity, quality, risk reduction, and reproducibility are research hypotheses that require controlled empirical validation.

Following evidence does not guarantee the truth: evidence can be incomplete or misread. DFI aims for fewer unsupported conclusions, and for conclusions that others can review.

The main open question is whether checkable evidence rules reduce how often engineers accept a false AI diagnosis. No result with people exists yet. A [first experiment with AI agents](experiments/evidence-loss/RESULTS.md) used simulated outages and does not show that DFI works in general. See the [validation plan](docs/validation.md) and the [related work](docs/related-work.md).

## Repository contents

- [docs/methodology.md](docs/methodology.md) — operational DFI method
- [docs/terminology.md](docs/terminology.md) — core vocabulary
- [docs/validation.md](docs/validation.md) — empirical validation plan
- [templates/dfi-case-template.md](templates/dfi-case-template.md) — reusable case template
- [schemas/dfi-case.schema.json](schemas/dfi-case.schema.json) — machine-readable case structure
- [tools/dfi-check.mjs](tools/dfi-check.mjs) — DFI Gate (v1.1 draft)
- [tools/dfi-keep.mjs](tools/dfi-keep.mjs) — keeps evidence before an action that could erase it
- [experiments/evidence-loss/](experiments/evidence-loss/) — protocol, code, data and results
- [theory/TEORIA.md](theory/TEORIA.md) — theory draft, in Spanish
- [examples/sample-case.json](examples/sample-case.json) — compact example
- [examples/adaptive-probe-demo.js](examples/adaptive-probe-demo.js) — educational JavaScript demo
- [docs/index.html](docs/index.html) — static project landing page source

## Quick start

Document a case using the template, capture evidence after every diagnostic test, and only promote a hypothesis to a conclusion when the recorded evidence supports it. The included JavaScript demo illustrates adaptive hypothesis updates:

~~~bash
node examples/adaptive-probe-demo.js
~~~

## Research, provenance and IP

- [Public research/authorship page](https://omarargenes.github.io/debugging-for-instances/research.html)
- [Provenance and authorship record](PROVENANCE.md)
- [Intellectual property strategy](INTELLECTUAL_PROPERTY.md)
- [First public DFI case](cases/DFI-001-wordpress-header-origin/README.md)
- [Machine-readable AI guide](docs/llms.txt)
- [AI review context](docs/AI_CONTEXT.md)
- [Machine-readable AI context JSON](docs/ai-context.json)
- [Reusable AI review prompt](prompts/AI_REVIEW_PROMPT.md)

## Citation

> Quispe, Omar Argenes. (2026). *Debugging for Instances (DFI): Marco metodológico de diagnóstico y depuración de software asistido por inteligencia artificial y basado en evidencia* (Version 1.0). Zenodo. https://doi.org/10.5281/zenodo.22986103

GitHub-compatible metadata is available in [CITATION.cff](CITATION.cff).

## Licensing

From version 1.1, DFI documentation is distributed under **CC BY 4.0**: you may share, translate and adapt it with attribution. The foundational v1.0 publication remains under CC BY-NC-ND 4.0. Reference source-code examples are licensed separately under the **MIT License**. See [LICENSE.md](LICENSE.md).

Licensing applies to the concrete materials in this repository; it does not create exclusive ownership over abstract debugging ideas, general engineering practices, independently developed methods, or prior scientific work.

## Responsible use

Security-related examples must be defensive, authorized, and evidence-driven. Do not submit credentials, private customer data, destructive payloads, persistence tooling, or material intended for unauthorized access.

See [SECURITY.md](SECURITY.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

---

**DFI v1.0 — Foundational repository**  
© 2026 Omar Argenes Quispe