import type { Concept } from '../../types/concept'

export const costLatencyTradeoffs: Concept = {
  meta: {
    slug: 'cost-latency-tradeoffs',
    title: 'Cost, Latency & Model Selection',
    shortDescription:
      'Choosing a model tier based on accuracy, latency budget, cost budget, and context-length needs, not just picking the biggest model.',
    category: 'Quality, Safety & Ops',
  },
  contentMarkdown: `
## What it is

Not every task needs the largest, most capable model available. Model selection is a routing
decision: given a task's actual requirements (how accurate does this need to be, how fast, how
cheap, how much context does it need to see), which model tier is the best fit? Larger, frontier
models cost more and respond slower; smaller, faster models are cheaper and quicker but less capable
on hard reasoning tasks.

This concept is about *which* model to call through an API. For the serving-layer engineering that
determines how fast and cheap inference itself actually is (batching, caching, quantization); see
[Model Serving & Inference Optimization](/concepts/model-serving).

## Why it matters

Defaulting to the biggest model for every call is a common, expensive mistake. At scale, the
difference between a small model and a frontier model can be an order of magnitude in both cost and
latency, money and responsiveness that matter a great deal for high-volume, low-complexity tasks
like classification, extraction, or simple formatting, where a small model performs just as well.
Conversely, under-provisioning a genuinely hard reasoning task with too small a model produces
unreliable results no amount of prompting can fully fix.

## How it works

Start from the task's actual requirements, not a default preference:

- **Accuracy**: how costly is a wrong answer? High-stakes tasks justify a larger model even at
  higher cost/latency.
- **Latency budget**: is this behind an interactive UI where users wait, or a background batch job
  where seconds don't matter?
- **Cost budget**: what's the acceptable cost per call at your expected volume?
- **Context length**: does the task require ingesting a very large document or codebase, which
  narrows which models are even viable?

These criteria point toward a model tier: **small/fast** for high-volume, low-complexity,
latency-sensitive work; **mid-tier** for a balance of capability and cost; **large/frontier** for
tasks where getting it right matters more than speed or price.

## Practical techniques

- Route dynamically: use a cheap model as a first pass, and escalate to a larger model only for
  cases it's uncertain about, rather than every request paying the frontier-model price.
- Re-evaluate periodically: model pricing and capability shift quickly; a routing decision made six
  months ago may no longer be optimal.
- Measure, don't guess: use [evals](/concepts/evals-observability) to confirm a smaller model
  actually holds up on your specific task before switching to save cost.

## Beyond a single call: portfolio-level thinking

Per-call model selection is the tactical version of this problem. At the system level, the same
questions apply to your whole model **portfolio**: which providers are you dependent on, what does
it cost to switch, and what happens if one becomes unavailable or drastically changes pricing? This
is where model selection becomes an architectural concern rather than a per-request one: see
[System Architecture for AI Products](/concepts/system-architecture) for how a provider abstraction
layer keeps that decision reversible instead of baked into every call site.

## Common pitfalls

- Always reaching for the largest model "to be safe" without measuring whether a cheaper one
  performs just as well on your actual task.
- Ignoring context-length constraints until a production request fails because the input didn't fit.
- Treating model choice as a one-time decision instead of revisiting it as both task volume and the
  model landscape change.
- Optimizing individual call sites without ever stepping back to ask whether the org is dangerously
  dependent on a single provider.
`.trim(),
  diagram: {
    nodes: [
      { id: 'task-requirements', type: 'stage', position: { x: 420, y: 0 }, data: { label: 'Task Requirements', kind: 'input' } },

      { id: 'accuracy', type: 'stage', position: { x: 0, y: 220 }, data: { label: 'Accuracy Needed', kind: 'process' } },
      { id: 'latency-budget', type: 'stage', position: { x: 280, y: 220 }, data: { label: 'Latency Budget', kind: 'process' } },
      { id: 'cost-budget', type: 'stage', position: { x: 560, y: 220 }, data: { label: 'Cost Budget', kind: 'process' } },
      { id: 'context-length', type: 'stage', position: { x: 840, y: 220 }, data: { label: 'Context Length', kind: 'process' } },

      { id: 'small-fast', type: 'stage', position: { x: 0, y: 440 }, data: { label: 'Small / Fast Model', kind: 'tool' } },
      { id: 'mid-tier', type: 'stage', position: { x: 420, y: 440 }, data: { label: 'Mid-tier Model', kind: 'tool' } },
      { id: 'large-frontier', type: 'stage', position: { x: 840, y: 440 }, data: { label: 'Large / Frontier Model', kind: 'tool' } },

      { id: 'recommendation', type: 'stage', position: { x: 420, y: 640 }, data: { label: 'Recommended Model', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'task-requirements', target: 'accuracy', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e2', source: 'task-requirements', target: 'latency-budget', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e3', source: 'task-requirements', target: 'cost-budget', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e4', source: 'task-requirements', target: 'context-length', sourceHandle: 'r', targetHandle: 't' },

      { id: 'e5', source: 'accuracy', target: 'large-frontier', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e6', source: 'latency-budget', target: 'small-fast', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e7', source: 'cost-budget', target: 'small-fast', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e8', source: 'context-length', target: 'mid-tier', sourceHandle: 'b', targetHandle: 't' },

      { id: 'e9', source: 'small-fast', target: 'recommendation', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e10', source: 'mid-tier', target: 'recommendation', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e11', source: 'large-frontier', target: 'recommendation', sourceHandle: 'b', targetHandle: 't' },
    ],
    legend: [
      { kind: 'input', label: 'Requirements' },
      { kind: 'process', label: 'Criterion' },
      { kind: 'tool', label: 'Model tier' },
      { kind: 'output', label: 'Recommendation' },
    ],
  },
  nodeDetails: {
    'task-requirements': {
      title: 'Task Requirements',
      description: 'The starting point: what does this specific task actually need, across accuracy, latency, cost, and context length?',
      tags: ['input'],
    },
    accuracy: {
      title: 'Accuracy Needed',
      description: 'How costly is a wrong answer? High-stakes correctness needs push toward a larger model.',
      tags: ['criterion'],
    },
    'latency-budget': {
      title: 'Latency Budget',
      description: 'Interactive, user-facing calls need fast responses; background/batch jobs can tolerate slower, more capable models.',
      tags: ['criterion'],
    },
    'cost-budget': {
      title: 'Cost Budget',
      description: 'What can you afford per call at your expected volume? High-volume, low-complexity tasks favor cheaper models.',
      tags: ['criterion'],
    },
    'context-length': {
      title: 'Context Length',
      description: 'How much input does the task need to ingest at once? This can outright rule out smaller-context models.',
      tags: ['criterion'],
    },
    'small-fast': {
      title: 'Small / Fast Model',
      description: 'Best for high-volume, latency-sensitive, lower-complexity tasks: classification, extraction, simple formatting.',
      tags: ['tier'],
    },
    'mid-tier': {
      title: 'Mid-tier Model',
      description: 'A balance of capability, cost, and context handling for moderately complex tasks.',
      tags: ['tier'],
    },
    'large-frontier': {
      title: 'Large / Frontier Model',
      description: 'Best when correctness on hard reasoning matters more than speed or price.',
      tags: ['tier'],
    },
    recommendation: {
      title: 'Recommended Model',
      description: 'The tier that best satisfies the task’s actual requirements, not necessarily the largest available model.',
      tags: ['output'],
    },
  },
}
