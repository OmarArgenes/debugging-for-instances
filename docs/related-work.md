# Related Work

This page supplements the foundational document. **Read** means the full text was read with AI assistance on 2026-12-24; the author must check the original before citing it. **Abstract** means only the abstract or a search summary was seen.

## Diagnosis with AI
| Work | Level | What it already does | What it does not cover |
|---|---|---|---|
| [AutoSD](https://arxiv.org/abs/2304.02195) (Kang et al., 2023) | Read | An LLM states a hypothesis and a **prediction before the experiment**, a debugger runs it and the LLM concludes. In a study with 20 people, explanations raised accuracy on 7 of 12 bugs and lowered it on 2. | The LLM judges its own hypothesis. No approval, rollback or record check. |
| [JustDiag!](https://arxiv.org/abs/2606.19407) (Bi et al., 2026) | Read | Links hypotheses, evidence, conflicts and alternatives, and can stop without a cause. Scored 57.7 against 51.0 without justification on 66 incidents, judged by an LLM. | No registered predictions, human in the diagnosis, correction or verification. |
| [DataTrace](https://arxiv.org/abs/2611.18926) (Kwok et al., 2026) | Read | **Checks mechanically** whether a correct cause rests on inspected evidence. On average, 18% of correct answers did not. | Needs a known answer. No human role or registered predictions. |
| [Beyond Fault Localization](https://arxiv.org/abs/2608.21310) (Lu et al., 2026) | Read | Classifies evidence failures in agent investigations. A prototype with checks before the verdict raised Acc@1 by 3.5–35.1 points. | Checks work through prompts and tools. No human control or correction. |
| [Free to Look, Free to Reason](https://arxiv.org/abs/2610.35767) (Bi et al., 2026) | Abstract | Simple harnesses outperformed hand-crafted investigation procedures. | Challenges any fixed procedure, including seven ordered phases. |
| [Why Do AI Agents Systematically Fail at Cloud RCA?](https://arxiv.org/abs/2602.09937) (Kim et al., 2026) | Abstract | Prompt engineering alone did not resolve the main failures. | Suggests that rules need an external check. |
| [ACED-Bench](https://arxiv.org/abs/2610.14381) (Chen et al., 2026) | Abstract | No tested model reliably repaired systems with two causes. | Motivates incidents with two causes. |
| [OpenRCA 2.0](https://arxiv.org/abs/2606.27154) (2026) | Abstract | Benchmark with step-by-step causal annotation. | To compare with the DFI incidents. |
| [PACE-LM](https://arxiv.org/abs/2309.05833) (2023) | Abstract | Estimates confidence in AI diagnoses of cloud incidents. | To check: any study of engineers' behaviour. |
| [Evidence-Gated ReAct](https://doi.org/10.5281/zenodo.20538924) (Wang, 2026-06-04) | Read | States the same principle for coding agents: “Reasoning is not evidence. No Evidence, No Change.” Requires evidence before code is modified. | Eight-page proposal with one illustrative case. No tool, record format, human approval, rollback or evaluation. |
| [VerifyRCA](https://doi.org/10.1109/icetis70504.2026.11633469) and [VeriTrail-RCA](https://doi.org/10.1109/mlise70044.2026.11607533) (2026) | Abstract | A verifier that is not an LLM, or a dedicated contradiction check, tests each cause against telemetry. | Localisation only, in microservices. |
| [RCAgentOps](https://doi.org/10.1109/aiotc71250.2026.11689122) (2026) | Abstract | Every hypothesis is linked to a structured evidence record and checked by fixed rules. | To check: human role and correction. |
| [HERO](https://doi.org/10.1145/3832783.3837509) (ASE 2026) | Abstract | Diagnosis as controlled discrimination between competing hypotheses. | To check: human role and correction. |

One DataTrace result supports a DFI rule: patches made without a diagnosis removed the fault in 50.9% of 53 visible-fault tasks, while locating the cause in 5.7%. **A passing retest does not prove the cause.**

## People who trust a wrong AI
| Work | Level | Relevant result | Caution |
|---|---|---|---|
| [To Trust or to Think](https://arxiv.org/abs/2102.09692) (Buçinca et al., 2021) | Read | Designs that force people to think reduced over-reliance on part of a task (.48 against .64). | Not on the full decision. Laypeople, nutrition task. |
| [Digital Nudges for Secure Development](https://arxiv.org/abs/2612.37424) (Díaz Ferreyra et al., 2026) | Read | With 97 participants, a warning increased changes made after a security scan. | Remaining issues did not differ. No group without a nudge. |
| [When AI Is Wrong on Purpose](https://arxiv.org/abs/2607.05068) (Pădurean et al., 2026) | Read | Students repaired deliberately faulty AI code. The authors **propose** asking for a checkable artifact or a hypothesis before continuing. | Observational. The failure was visible. |
| [Automation bias in physicians](https://www.medrxiv.org/content/10.1101/2025.08.23.25334280v1) (Qazi et al., 2025) | Abstract, plus registered protocol | Randomised trial with deliberate errors in AI diagnoses. | Preprint. Full results still to be read. |
| [HATRA](https://doi.org/10.68995/qjmr.v1i1.12) (Thangaveloo, 2026-12-01) | Read, sections 2.6–5.11 | **Closest framework found.** For security operations: evidence gate, independent challenge of the AI, authorised action with rollback, a minimum decision record, and a proposed study that includes misleading AI advice. | Conceptual and untested, as its author states. Not software debugging. No program checks the record; no prediction before the test or artifact hashes were found. |
| [Structured explanations in LLM code review](https://doi.org/10.30837/bi.2026.3(106).02) (2026) | Abstract | Pre-registered pilot with 8 professional developers. Explanations did not change appropriate reliance (0.83 in both conditions) and over-reliance on false positives **increased**. | Code review, not diagnosis. Very small sample. |
| [Explainable AI and trust in AI-assisted code review](https://doi.org/10.1145/3832184) (Gao et al., 2026-10-01) | Abstract | With 34 participants, full explanations gave the highest trust, but moderate ones the highest agreement with the AI (89.22%). | Code review, not diagnosis. The abstract does not say how often participants accepted wrong advice. |
| [AI explanation styles in debugging](https://doi.org/10.1109/educon67543.2026.11574352) (2026) | Abstract | Measures accuracy, confidence and reliance of IT students in 12 debugging tasks. | Students. Tests explanation formats, not rules for checking. |

## Comparison by step
Zeller's log is described here as reported by AutoSD (§2.2). The original book must be checked.

| Element | Zeller's scientific debugging | AutoSD | DFI v1.1 |
|---|---|---|---|
| Hypothesis, prediction, experiment, observation, conclusion | Yes | Yes | Yes, inherited |
| Prediction before the test | Part of the log | By generation order | Checked by a program |
| Who decides whether a hypothesis holds | The developer | The LLM | The engineer, citing recorded tests |
| Alternatives not excluded | To check | Rejected hypotheses can be shown | Mandatory |
| Preserving evidence before destroying it | To check | Not found | Mandatory |
| Human approval and rollback | To check | Not found | Mandatory |
| Retest of the original path | To check | Benchmark tests, as evaluation | Mandatory for a resolved case |
| Record of AI proposals and human decisions | Not applicable | Not found | Mandatory when AI is used |

## Position
**Not new in DFI:** debugging by hypotheses, predicting before testing, using an LLM for it, linking causes to evidence, checking support mechanically, closing without a cause, requiring evidence before a change (Evidence-Gated ReAct), or combining evidence, challenge, authority, rollback and a decision record (HATRA, for security operations).

**Candidate contribution, narrower than before the search:** an *implemented* version for software faults. One tool-independent record that a program can check, covering predictions, preserved artifacts, cause, approval, rollback and retest, plus what the AI proposed and what the engineer decided. The stronger contribution would be **experimental evidence that it helps**, which neither HATRA nor Evidence-Gated ReAct reports.

DFI v1.0 (2026-09-27) was published after Evidence-Gated ReAct and before HATRA. Its v1.1 rules came after both, so both must be cited.

None of the works read combines these elements in a program that checks them. This is not a systematic review and does not support a claim to be first.

**Open question:** no work found measures whether practising engineers accept false AI diagnoses of software faults, or whether checkable rules reduce it. The closest are the code-review pilot and the student study above.

## Search record
OpenAlex, title and abstract, from 2020, run on 2026-12-24. Titles were screened by AI; the closest abstracts were then read. One database and one screener: this is a structured search, **not** a systematic review.

| Query topic (all combined with AI or LLM terms) | Results | Screened |
|---|---|---|
| Over-reliance or automation bias + debugging, fault localisation, root cause or incident response | 133 | 133 |
| Over-reliance or automation bias + developers + experiment | 28 | 28 |
| Root cause, fault localisation or debugging + hypothesis + evidence or falsification | 65 | 65 |
| Diagnosis + unsupported claims or evidence-grounded + software | 10 | 10 |
| Cognitive forcing or structured verification + software | 41 | 41 |

## Still to do
- Second screener and the exact queries in a registered protocol.
- Systematic search in ACM Digital Library, IEEE Xplore and Scopus, including change management, incident response and provenance.
- Zeller's book, compared step by step.
- Full reading of the works marked Abstract.
