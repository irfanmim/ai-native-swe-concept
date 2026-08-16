import type { Concept } from '../../types/concept'

export const orchestration: Concept = {
  meta: {
    slug: 'orchestration',
    title: 'Orchestration & Multi-Step Pipelines',
    shortDescription:
      'Coordinating deterministic multi-step task graphs (with parallelism, joins, and retries) around one or more LLM calls.',
    category: 'Agents & Orchestration',
  },
  contentMarkdown: `
## What it is

Not every multi-step AI task should be a free-roaming [agentic loop](/concepts/agentic-tool-use).
Often the *shape* of the workflow is known in advance (do A, then B and C in parallel, then join
their results into D), and only individual steps involve an LLM call. **Orchestration** is running
that known task graph (a DAG, directed acyclic graph) reliably: with parallel execution where
possible, explicit join points, and retry logic around the steps that can fail.

## Why it matters

Fully autonomous agent loops are flexible but harder to make reliable, observable, and cheap: the
model re-decides the plan every step. When you already know the plan, encoding it as an explicit
pipeline gets you:

- **Predictability**: the same task graph runs the same way every time, with LLM calls doing focused
  work at known points rather than open-ended planning.
- **Parallelism**: independent steps run concurrently instead of serially, which a pure
  reasoning-loop agent won't naturally discover.
- **Targeted retries**: a failed step can be retried in isolation instead of restarting the whole
  task or leaving the agent to reason its way back.

## How it works

An **orchestrator** owns the task graph and drives execution:

1. It starts the entry task(s).
2. When independent tasks are ready, it runs them **in parallel**.
3. A **join** step waits for all its inputs before proceeding: this is where results from parallel
   branches get combined.
4. Each task can be wrapped with a **retry policy**: on failure, retry with backoff up to a limit
   before surfacing the failure.
5. **Conditional branches** let the graph's path depend on a task's output, without going fully
   open-ended.

## Practical techniques

- Model the pipeline as data (a graph definition), not as ad-hoc imperative code: it becomes
  inspectable, testable, and visualizable.
- Put retries at the smallest failing unit, not the whole pipeline: cheaper and faster to recover.
- Keep LLM calls inside pipeline *nodes*, not driving pipeline *structure*: let deterministic code
  own the shape of the graph.

## Common pitfalls

- Building a bespoke agent loop for a workflow whose steps are actually fixed and well understood:
  more expensive and less reliable than it needs to be.
- No idempotency on retried steps: retrying a step with side effects (like sending an email) without
  guarding against duplicates.
- Missing timeouts on individual tasks, letting one slow step stall the entire pipeline.
`.trim(),
  diagram: {
    nodes: [
      { id: 'orchestrator', type: 'agent', position: { x: 0, y: 150 }, data: { label: 'Orchestrator', kind: 'agent' } },
      { id: 'task-a', type: 'stage', position: { x: 280, y: 150 }, data: { label: 'Task A', kind: 'process' } },
      { id: 'task-b', type: 'stage', position: { x: 540, y: 20 }, data: { label: 'Task B', kind: 'process' } },
      { id: 'task-c', type: 'stage', position: { x: 540, y: 280 }, data: { label: 'Task C', kind: 'process' } },
      { id: 'join', type: 'stage', position: { x: 800, y: 150 }, data: { label: 'Join', kind: 'process' } },
      { id: 'task-d', type: 'stage', position: { x: 1060, y: 150 }, data: { label: 'Task D', kind: 'process' } },
      { id: 'retry-check', type: 'decision', position: { x: 1060, y: 340 }, data: { label: 'Failed?', kind: 'decision' } },
      { id: 'done', type: 'stage', position: { x: 1340, y: 150 }, data: { label: 'Done', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'orchestrator', target: 'task-a', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'task-a', target: 'task-b', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'task-a', target: 'task-c', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e4', source: 'task-b', target: 'join', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e5', source: 'task-c', target: 'join', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e6', source: 'join', target: 'task-d', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e7', source: 'task-d', target: 'retry-check', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e8', source: 'retry-check', target: 'task-d', sourceHandle: 'r', targetHandle: 'l', label: 'retry', animated: true },
      { id: 'e9', source: 'task-d', target: 'done', sourceHandle: 'r', targetHandle: 'l', label: 'ok' },
    ],
    legend: [
      { kind: 'agent', label: 'Orchestrator' },
      { kind: 'process', label: 'Pipeline task' },
      { kind: 'decision', label: 'Retry check' },
      { kind: 'output', label: 'Result' },
    ],
  },
  nodeDetails: {
    orchestrator: {
      title: 'Orchestrator',
      description: 'Owns the task graph definition and drives execution: starts tasks, waits for joins, applies retry policy.',
      tags: ['control'],
    },
    'task-a': {
      title: 'Task A',
      description: 'The entry step. Its output fans out to two independent downstream tasks.',
      tags: ['step'],
    },
    'task-b': {
      title: 'Task B',
      description: 'Runs in parallel with Task C: independent work that does not need to wait.',
      tags: ['parallel'],
    },
    'task-c': {
      title: 'Task C',
      description: 'Runs in parallel with Task B.',
      tags: ['parallel'],
    },
    join: {
      title: 'Join',
      description: 'Waits for both Task B and Task C to complete before combining their results and continuing.',
      tags: ['sync'],
    },
    'task-d': {
      title: 'Task D',
      description: 'Consumes the joined result. Wrapped with a retry policy in case it fails.',
      tags: ['step'],
    },
    'retry-check': {
      title: 'Failed?',
      description: 'On failure, retries Task D (often with backoff, up to a limit) instead of failing the whole pipeline.',
      tags: ['resilience'],
    },
    done: {
      title: 'Done',
      description: 'The pipeline completes once Task D succeeds.',
      tags: ['output'],
    },
  },
}
