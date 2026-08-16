import type { Concept } from '../../types/concept'

export const evalsObservability: Concept = {
  meta: {
    slug: 'evals-observability',
    title: 'Evals & Observability',
    shortDescription:
      'Offline evaluation against golden datasets before shipping, plus online tracing and monitoring once a system is in production.',
    category: 'Quality, Safety & Ops',
  },
  contentMarkdown: `
## What it is

Two complementary practices keep an AI system trustworthy over time:

- **Evals (offline)**: running a model or pipeline against a curated "golden" dataset with known
  good answers, scoring the results, and using that score to decide whether a change is safe to
  ship.
- **Observability (online)**: tracing and logging real production traffic so you can see what the
  system is actually doing, catch regressions live, and debug specific failures after the fact.

Without evals, every change to a prompt, model, or pipeline is a guess. Without observability, you
find out about production problems from users instead of dashboards.

## Why it matters

LLM-based systems fail in ways traditional software often doesn't: subtly, non-deterministically, and
in ways that are hard to catch with a quick manual check. A prompt tweak that improves one example
can silently regress ten others. Evals turn "does this feel better?" into a measurable, repeatable
comparison; observability turns "something feels off in prod" into a traceable, debuggable signal.

## How it works

**Offline (evals):**

1. A **golden dataset** of representative inputs (and ideally expected outputs or scoring criteria)
   is maintained and grown over time, including past failure cases; see
   [Data Curation for RAG & Eval Sets](/concepts/data-curation) for how that dataset actually gets
   built and kept current.
2. The **model/pipeline under test** runs against every example.
3. **Evaluators** score the results: exact-match for deterministic tasks, LLM-as-judge for
   open-ended quality, human review for the highest-stakes cases.
4. Results feed a **metrics dashboard**, and a **regression gate** blocks shipping changes that drop
   scores below an agreed threshold. Trusting that gate depends on sound methodology; see
   [Evaluation Methodology & Benchmark Design](/concepts/eval-methodology) for how to know a
   difference is real rather than noise.

**Online (observability):**

1. **Production traffic** flows through the live system.
2. **Tracing/logging** captures the full request (prompt, retrieved context, tool calls, response)
   for every call, not just failures.
3. An **observability dashboard** surfaces latency, cost, error rate, and quality signals in
   aggregate.
4. **Alerting** flags anomalies (spikes in errors, cost, or latency) before they become a
   large-scale incident.

## Making it a team habit, not a personal one

A regression gate only protects the team if everyone's changes actually run through it, and a golden
dataset only stays useful if new failure cases keep getting added to it as a habit, not a one-off
setup task. Turning "I run evals before I ship" into "this team can't ship without evals passing" is
a [technical leadership](/concepts/technical-leadership) problem as much as an engineering one.

## Common pitfalls

- Evaluating only on easy, hand-picked examples instead of real, messy production-like cases.
- No regression gate: evals exist but nothing actually blocks a bad change from shipping.
- Tracing only failures, not successes: without a baseline of "normal," you can't tell a regression
  from noise.
- Treating evals as a one-time setup instead of a living dataset that grows with every new failure
  mode discovered in production.
`.trim(),
  diagram: {
    nodes: [
      { id: 'golden-dataset', type: 'stage', position: { x: 0, y: 0 }, data: { label: 'Golden Dataset', kind: 'input' } },
      { id: 'model-under-test', type: 'stage', position: { x: 240, y: 0 }, data: { label: 'Model Under Test', kind: 'process' } },
      { id: 'evaluators', type: 'stage', position: { x: 480, y: 0 }, data: { label: 'Evaluators', sublabel: 'match / judge / human', kind: 'tool' } },
      { id: 'metrics-dashboard', type: 'stage', position: { x: 720, y: 0 }, data: { label: 'Metrics Dashboard', kind: 'store' } },
      { id: 'regression-gate', type: 'decision', position: { x: 960, y: -20 }, data: { label: 'Regression Gate', kind: 'decision' } },
      { id: 'ship-decision', type: 'stage', position: { x: 1240, y: 0 }, data: { label: 'Ship / Block', kind: 'output' } },

      { id: 'prod-traffic', type: 'stage', position: { x: 0, y: 260 }, data: { label: 'Production Traffic', kind: 'input' } },
      { id: 'tracing', type: 'stage', position: { x: 240, y: 260 }, data: { label: 'Tracing / Logging', kind: 'process' } },
      { id: 'observability-dashboard', type: 'stage', position: { x: 480, y: 260 }, data: { label: 'Observability Dashboard', kind: 'store' } },
      { id: 'alerting', type: 'stage', position: { x: 720, y: 260 }, data: { label: 'Alerting', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'golden-dataset', target: 'model-under-test', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'model-under-test', target: 'evaluators', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'evaluators', target: 'metrics-dashboard', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e4', source: 'metrics-dashboard', target: 'regression-gate', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e5', source: 'regression-gate', target: 'ship-decision', sourceHandle: 'r', targetHandle: 'l' },

      { id: 'e6', source: 'prod-traffic', target: 'tracing', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e7', source: 'tracing', target: 'observability-dashboard', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e8', source: 'observability-dashboard', target: 'alerting', sourceHandle: 'r', targetHandle: 'l' },
    ],
    legend: [
      { kind: 'input', label: 'Data / traffic' },
      { kind: 'process', label: 'Processing step' },
      { kind: 'tool', label: 'Evaluator' },
      { kind: 'store', label: 'Dashboard' },
      { kind: 'decision', label: 'Gate' },
      { kind: 'output', label: 'Outcome' },
    ],
  },
  nodeDetails: {
    'golden-dataset': {
      title: 'Golden Dataset',
      description: 'Curated representative inputs with known-good answers or scoring criteria, grown over time from real failure cases.',
      tags: ['offline'],
    },
    'model-under-test': {
      title: 'Model Under Test',
      description: 'The candidate model, prompt, or pipeline version being evaluated before shipping.',
      tags: ['offline'],
    },
    evaluators: {
      title: 'Evaluators',
      description: 'Score the results: exact-match for deterministic tasks, LLM-as-judge for open-ended quality, human review for the highest stakes.',
      tags: ['offline'],
    },
    'metrics-dashboard': {
      title: 'Metrics Dashboard',
      description: 'Aggregates eval scores over time so trends and regressions across versions are visible.',
      tags: ['offline'],
    },
    'regression-gate': {
      title: 'Regression Gate',
      description: 'Blocks shipping a change whose eval scores drop below an agreed threshold: the mechanism that makes evals matter, not just exist.',
      tags: ['offline', 'gate'],
    },
    'ship-decision': {
      title: 'Ship / Block',
      description: 'The final call on whether this change is safe to release.',
      tags: ['offline'],
    },
    'prod-traffic': {
      title: 'Production Traffic',
      description: 'Real user requests hitting the live system.',
      tags: ['online'],
    },
    tracing: {
      title: 'Tracing / Logging',
      description: 'Captures full request detail (prompt, context, tool calls, response) for every call, not only failures.',
      tags: ['online'],
    },
    'observability-dashboard': {
      title: 'Observability Dashboard',
      description: 'Surfaces latency, cost, error rate, and quality signals in aggregate across live traffic.',
      tags: ['online'],
    },
    alerting: {
      title: 'Alerting',
      description: 'Flags anomalies (error spikes, cost spikes, latency regressions) before they become a large incident.',
      tags: ['online'],
    },
  },
}
