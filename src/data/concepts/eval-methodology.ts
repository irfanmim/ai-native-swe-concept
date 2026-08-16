import type { Concept } from '../../types/concept'

export const evalMethodology: Concept = {
  meta: {
    slug: 'eval-methodology',
    title: 'Evaluation Methodology & Benchmark Design',
    shortDescription:
      'The research-methodology half production evals assume is solid: designing a benchmark that measures what matters, and knowing whether a difference is real.',
    category: 'AI Engineering',
  },
  contentMarkdown: `
## What it is

[Evals & Observability](/concepts/evals-observability) covers the production pipeline: running a
golden dataset through evaluators and gating regressions. This concept is a layer underneath that:
how do you design a benchmark that actually measures what you care about, and how do you know
whether a difference between two candidates (models, prompts, pipelines) is real signal or noise?

## Why it matters

A regression gate is only as trustworthy as the benchmark behind it. A benchmark that's easy to
game, contaminated with data the model has already seen, or too small to distinguish real
improvement from random variance will pass or fail changes for the wrong reasons: worse than having
no gate at all, because it creates false confidence.

## How it works

- **Design for what you actually care about**: a benchmark that measures something adjacent to the
  real goal (e.g. fluency instead of factual correctness) will optimize the wrong thing if you start
  treating its score as ground truth.
- **Held-out test set**: data the candidates were never trained or tuned against, kept separate
  from anything used during development, so the comparison reflects generalization rather than
  memorization.
- **Paired comparison**: running Candidate A and Candidate B on the *same* inputs and comparing
  results directly is far more sensitive than comparing their scores from separate, unpaired runs.
- **Statistical significance check**: with a small sample, an apparent improvement can easily be
  noise. A significance test (or at minimum, a large enough held-out set with a clear effect size)
  is what separates "looks better" from "is better."
- **Ship or hold**: the outcome of that check drives the actual decision, not a gut read of a few
  example outputs.

Watch for **benchmark contamination**: if a public benchmark's data leaked into training data
anywhere in the stack, scores on it stop meaning anything; this is a growing risk as models train
on ever-larger scrapes of the public internet.

## Practical techniques

- Keep held-out sets genuinely held out: track exactly what's in them and audit that nothing from
  them leaked into prompts, few-shot examples, or fine-tuning data.
- Prefer paired comparisons over independent scores whenever you're comparing two specific
  candidates: it controls for per-example difficulty and needs a much smaller sample to detect a
  real difference.
- Report effect size and confidence, not just a single score: "62% vs 58%, not statistically
  significant at this sample size" is more honest and more useful than either number alone.
- Periodically refresh benchmarks with new, uncontaminated examples, especially for anything drawn
  even partly from public data.

## Common pitfalls

- Treating a benchmark score as ground truth instead of a proxy for what you actually care about.
- Declaring a "win" from a small, unpaired sample where the difference is well within noise.
- Reusing a public benchmark for years without checking whether it has since leaked into training
  data somewhere in the pipeline.
- Optimizing directly against the benchmark used for the ship/hold decision, which, like any metric
  under optimization pressure, starts to diverge from the real-world quality it was meant to proxy.
`.trim(),
  diagram: {
    nodes: [
      { id: 'candidate-a', type: 'stage', position: { x: 0, y: 0 }, data: { label: 'Candidate A', kind: 'input' } },
      { id: 'candidate-b', type: 'stage', position: { x: 0, y: 150 }, data: { label: 'Candidate B', kind: 'input' } },
      { id: 'held-out-set', type: 'stage', position: { x: 280, y: 75 }, data: { label: 'Held-out Test Set', kind: 'store' } },
      { id: 'contamination-note', type: 'stage', position: { x: 280, y: 280 }, data: { label: 'Contamination Check', sublabel: 'no data leakage?', kind: 'annotation' } },
      { id: 'paired-comparison', type: 'stage', position: { x: 560, y: 75 }, data: { label: 'Paired Comparison', kind: 'process' } },
      { id: 'significance-check', type: 'decision', position: { x: 840, y: 60 }, data: { label: 'Statistically Significant?', kind: 'decision' } },
      { id: 'ship', type: 'stage', position: { x: 1140, y: -60 }, data: { label: 'Ship', kind: 'output' } },
      { id: 'hold', type: 'stage', position: { x: 1140, y: 220 }, data: { label: 'Hold', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'candidate-a', target: 'held-out-set', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'candidate-b', target: 'held-out-set', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'contamination-note', target: 'held-out-set', sourceHandle: 'r', targetHandle: 'l', label: 'must hold' },
      { id: 'e4', source: 'held-out-set', target: 'paired-comparison', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e5', source: 'paired-comparison', target: 'significance-check', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e6', source: 'significance-check', target: 'ship', sourceHandle: 'r', targetHandle: 'l', label: 'significant win' },
      { id: 'e7', source: 'significance-check', target: 'hold', sourceHandle: 'b', targetHandle: 'l', label: 'inconclusive' },
    ],
    legend: [
      { kind: 'input', label: 'Candidate' },
      { kind: 'store', label: 'Test set' },
      { kind: 'annotation', label: 'Methodology check' },
      { kind: 'process', label: 'Comparison' },
      { kind: 'decision', label: 'Significance test' },
      { kind: 'output', label: 'Decision' },
    ],
  },
  nodeDetails: {
    'candidate-a': {
      title: 'Candidate A',
      description: 'One of the two models, prompts, or pipelines being compared, often the current production version.',
      tags: ['candidate'],
    },
    'candidate-b': {
      title: 'Candidate B',
      description: 'The other candidate, often the proposed change.',
      tags: ['candidate'],
    },
    'held-out-set': {
      title: 'Held-out Test Set',
      description: 'Data neither candidate was trained or tuned against: the comparison only means something if this genuinely held out.',
      tags: ['methodology'],
    },
    'contamination-note': {
      title: 'Contamination Check',
      description: 'Verifies nothing from the held-out set leaked into prompts, few-shot examples, or training data anywhere in the stack.',
      tags: ['methodology'],
    },
    'paired-comparison': {
      title: 'Paired Comparison',
      description: 'Both candidates run on the exact same inputs: far more sensitive than comparing separately-computed scores.',
      tags: ['methodology'],
    },
    'significance-check': {
      title: 'Statistically Significant?',
      description: 'Checks whether an apparent improvement is real signal or noise given the sample size: the gate between "looks better" and "is better."',
      tags: ['methodology'],
    },
    ship: {
      title: 'Ship',
      description: 'The candidate wins with a statistically significant, real difference.',
      tags: ['outcome'],
    },
    hold: {
      title: 'Hold',
      description: 'The difference is inconclusive: not a rejection, just not yet enough evidence to ship.',
      tags: ['outcome'],
    },
  },
}
