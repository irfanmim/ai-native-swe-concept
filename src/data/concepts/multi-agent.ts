import type { Concept } from '../../types/concept'

export const multiAgent: Concept = {
  meta: {
    slug: 'multi-agent',
    title: 'Multi-Agent Systems',
    shortDescription:
      'Multiple specialized agents (a planner plus workers) collaborating through shared state, versus one monolithic agent doing everything.',
    category: 'Agents & Orchestration',
  },
  contentMarkdown: `
## What it is

Instead of one agent trying to do everything, a multi-agent system splits work across several
specialized agents: for example a **planner/orchestrator** agent that breaks down a goal, and
**worker** agents (researcher, coder, reviewer) each focused on one kind of sub-task. They
coordinate through a shared communication channel (often called a **blackboard** or message bus)
rather than one giant context trying to hold everything at once.

## Why it matters

A single agent juggling research, coding, and review in one context window runs into real limits:
its context gets crowded with irrelevant detail from other phases, and a prompt tuned for "write
good code" is rarely also tuned for "review code critically." Splitting roles lets each agent have a
focused system prompt, a narrower toolset, and a cleaner context, often producing more reliable
results than one agent context-switching between very different jobs.

## How it works

1. The **orchestrator/planner** breaks the overall goal into sub-tasks and assigns them to worker
   agents.
2. Worker agents (researcher, coder, reviewer, etc.) execute their sub-task, each with its own
   focused prompt and tools.
3. Agents communicate through a **shared blackboard**: a common store of intermediate results and
   messages, rather than passing enormous context directly between every pair of agents.
4. The orchestrator reads back the aggregated results from the blackboard and decides the next step,
   or produces the final output.

## Practical techniques

- Give each agent a narrow, well-defined role; vague role boundaries lead to duplicated or
  conflicting work.
- Make the blackboard the source of truth for shared state, not agent-to-agent direct messaging,
  which gets hard to reason about as the number of agents grows.
- Put a reviewer/critic agent in the loop for tasks where correctness matters: a second agent
  checking a first agent's work catches errors a single self-review pass often misses.

## Common pitfalls

- Adding agents for their own sake; every additional agent adds coordination overhead and failure
  modes; use multi-agent when task specialization genuinely helps, not by default.
- No termination condition for the group: coordination loops between agents can stall or cycle
  indefinitely without a clear "we're done" signal from the orchestrator.
- Letting cost multiply unchecked: N agents can mean roughly N times the LLM calls; budget for it.
`.trim(),
  diagram: {
    nodes: [
      { id: 'orchestrator', type: 'agent', position: { x: 420, y: 0 }, data: { label: 'Orchestrator', sublabel: 'planner', kind: 'agent' } },
      { id: 'researcher', type: 'agent', position: { x: 0, y: 240 }, data: { label: 'Researcher', kind: 'agent' } },
      { id: 'coder', type: 'agent', position: { x: 420, y: 240 }, data: { label: 'Coder', kind: 'agent' } },
      { id: 'reviewer', type: 'agent', position: { x: 840, y: 240 }, data: { label: 'Reviewer', kind: 'agent' } },
      { id: 'blackboard', type: 'stage', position: { x: 420, y: 480 }, data: { label: 'Shared Blackboard', sublabel: 'message bus', kind: 'store' } },
      { id: 'output', type: 'stage', position: { x: 420, y: 680 }, data: { label: 'Final Output', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'orchestrator', target: 'researcher', sourceHandle: 'b', targetHandle: 't', label: 'assign' },
      { id: 'e2', source: 'orchestrator', target: 'coder', sourceHandle: 'b', targetHandle: 't', label: 'assign' },
      { id: 'e3', source: 'orchestrator', target: 'reviewer', sourceHandle: 'b', targetHandle: 't', label: 'assign' },
      { id: 'e4', source: 'researcher', target: 'blackboard', sourceHandle: 'b', targetHandle: 't', markerStart: 'arrowclosed' },
      { id: 'e5', source: 'coder', target: 'blackboard', sourceHandle: 'b', targetHandle: 't', markerStart: 'arrowclosed' },
      { id: 'e6', source: 'reviewer', target: 'blackboard', sourceHandle: 'b', targetHandle: 't', markerStart: 'arrowclosed' },
      { id: 'e7', source: 'blackboard', target: 'orchestrator', sourceHandle: 'r', targetHandle: 'l', label: 'aggregate', animated: true },
      { id: 'e8', source: 'orchestrator', target: 'output', sourceHandle: 'r', targetHandle: 'l', label: 'produces' },
    ],
    legend: [
      { kind: 'agent', label: 'Agent' },
      { kind: 'store', label: 'Shared state' },
      { kind: 'output', label: 'Final output' },
    ],
  },
  nodeDetails: {
    orchestrator: {
      title: 'Orchestrator / Planner',
      description: 'Breaks the goal into sub-tasks and assigns them to specialized worker agents.',
      tags: ['planner'],
    },
    researcher: {
      title: 'Researcher Agent',
      description: 'Focused on gathering and synthesizing information: its own prompt and tools, tuned for that job alone.',
      tags: ['worker'],
    },
    coder: {
      title: 'Coder Agent',
      description: 'Focused on implementation: reads relevant blackboard state, writes code, reports results back.',
      tags: ['worker'],
    },
    reviewer: {
      title: 'Reviewer Agent',
      description: 'Critically checks the work of other agents: a second, differently-prompted pass catches errors self-review misses.',
      tags: ['worker'],
    },
    blackboard: {
      title: 'Shared Blackboard',
      description: 'The common store all agents read from and write to, the source of truth for coordination, instead of direct agent-to-agent messaging.',
      tags: ['coordination'],
    },
    output: {
      title: 'Final Output',
      description: 'The orchestrator reads the aggregated blackboard state and produces the final result.',
      tags: ['output'],
    },
  },
}
