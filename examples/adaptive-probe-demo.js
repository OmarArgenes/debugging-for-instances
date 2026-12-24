/**
 * DFI adaptive probe demo
 * MIT-licensed reference code. See ../LICENSE.md
 *
 * Teaching example only. Probabilities are illustrative, not measured.
 * The next probe is the one with the greatest expected information gain
 * per unit of cost and risk; evidence then updates beliefs with Bayes' rule.
 */

const statements = {
  H1: 'The UI issue originates in local component state.',
  H2: 'The UI issue originates in the API response.',
  H3: 'The UI issue originates in a stale browser cache.'
};

// likelihood: probability of a positive observation if each hypothesis is true
const probes = [
  { id: 'P1', question: 'Does the page show an error banner?', cost: 1, risk: 0, likelihood: { H1: 0.5, H2: 0.5, H3: 0.5 } },
  { id: 'P2', question: 'Is the API payload already incorrect?', cost: 2, risk: 0, likelihood: { H1: 0.05, H2: 0.95, H3: 0.1 } },
  { id: 'P3', question: 'Does component state differ from the payload?', cost: 2, risk: 0, likelihood: { H1: 0.95, H2: 0.05, H3: 0.1 } }
];
const observations = { P1: true, P2: false, P3: true };

const entropy = (b) => -Object.values(b).reduce((s, p) => s + (p > 0 ? p * Math.log2(p) : 0), 0);

function update(belief, probe, positive) {
  const raw = Object.entries(belief).map(([h, p]) => [h, p * (positive ? probe.likelihood[h] : 1 - probe.likelihood[h])]);
  const total = raw.reduce((s, [, p]) => s + p, 0);
  return Object.fromEntries(raw.map(([h, p]) => [h, p / total]));
}

function expectedGain(belief, probe) {
  const yes = Object.entries(belief).reduce((s, [h, p]) => s + p * probe.likelihood[h], 0);
  return entropy(belief) - yes * entropy(update(belief, probe, true)) - (1 - yes) * entropy(update(belief, probe, false));
}

const value = (belief, probe) => expectedGain(belief, probe) / (1 + probe.cost + probe.risk);

let belief = { H1: 1 / 3, H2: 1 / 3, H3: 1 / 3 };
let remaining = [...probes];

while (remaining.length) {
  const probe = remaining.reduce((a, b) => (value(belief, b) > value(belief, a) ? b : a));
  console.log(`\n${probe.id}: ${probe.question} (expected gain ${expectedGain(belief, probe).toFixed(2)} bits)`);
  belief = update(belief, probe, observations[probe.id]);
  console.table(Object.entries(belief).map(([id, p]) => ({ id, statement: statements[id], belief: p.toFixed(2) })));
  remaining = remaining.filter((p) => p !== probe);

  const [id, p] = Object.entries(belief).sort((a, b) => b[1] - a[1])[0];
  if (p >= 0.85) {
    console.log(`Evidence currently supports ${id}: ${statements[id]}`);
    break;
  }
}

console.log('\nP1 is the cheapest probe but cannot separate the hypotheses, so it is never chosen first.');
console.log('DFI rule: a supported hypothesis still needs a verified correction.');
