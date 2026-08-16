import type { Concept } from '../../types/concept'

export const agenticToolUse: Concept = {
  meta: {
    slug: 'agentic-tool-use',
    title: 'Agentic Workflows & Tool Use',
    shortDescription:
      'The reason → act → observe loop that lets an LLM take real actions via tools toward a goal, rather than just answering in one shot.',
    category: 'Agents & Orchestration',
  },
  contentMarkdown: `
## What it is

An "agent" in this context is an LLM wired into a loop: given a goal, it reasons about what to do
next, optionally calls a **tool** (a function, an API, a shell command, a search), observes the
result, and repeats, until it decides the goal is achieved. This is fundamentally different from a
single request/response call: the model is making a sequence of decisions, not just generating text.

## Why it matters

Plenty of real tasks can't be solved in one shot: "find the bug, fix it, and confirm the tests
pass" requires reading files, editing code, running a command, and reacting to its output. Agentic
loops are what let an LLM handle multi-step, open-ended tasks where the exact sequence of actions
isn't known in advance: the model figures it out as it goes, informed by what each action reveals.

## How it works

The loop has four parts:

1. **Reason**: given the goal and everything observed so far, the agent decides what to do next.
2. **Act**: if a tool call is needed, the agent emits a [structured](/concepts/structured-outputs)
   request naming the tool and its arguments.
3. **Execute**: the orchestration code actually runs the tool and captures its result (or error).
4. **Observe**: the result is fed back into the agent's context, and the loop repeats from Reason.

The loop exits when the agent decides the goal is met (or a step/time/cost budget runs out, a
critical safeguard against runaway loops).

## Practical techniques

- **Give the agent a way to stop**: an explicit "I'm done" signal, plus hard limits on steps, time,
  and cost, so failures degrade gracefully instead of looping forever.
- **Keep tools narrow and well-described**: a small set of precise tools with clear docstrings
  outperforms a large set of vague, overlapping ones.
- **Surface errors, don't swallow them**: a failed tool call should be observable to the agent so it
  can adapt, not silently ignored.
- **Log every step**: agentic loops are much harder to debug after the fact than single calls; see
  [Evals & Observability](/concepts/evals-observability).

## Common pitfalls

- No loop budget: an agent that can spin indefinitely on a stuck task, burning cost with no result.
- Tools with side effects and no confirmation step for high-stakes actions (see
  [Safety & Guardrails](/concepts/safety-guardrails)), or tool permissions broader than the task
  needs (see [AI Security & Threat Modeling](/concepts/ai-security)).
- Cramming every possible action into the loop's context instead of exposing only the tools relevant
  to the current step.
`.trim(),
  diagram: {
    nodes: [
      { id: 'goal', type: 'stage', position: { x: 0, y: 160 }, data: { label: 'Goal', kind: 'input' } },
      { id: 'agent', type: 'agent', position: { x: 260, y: 130 }, data: { label: 'Agent', sublabel: 'reasoning', kind: 'agent' } },
      { id: 'decision', type: 'decision', position: { x: 560, y: 130 }, data: { label: 'Tool call needed?', kind: 'decision' } },
      { id: 'tool-exec', type: 'stage', position: { x: 860, y: 0 }, data: { label: 'Tool Execution', kind: 'tool' } },
      { id: 'observation', type: 'stage', position: { x: 860, y: 280 }, data: { label: 'Observation', kind: 'process' } },
      { id: 'final-answer', type: 'stage', position: { x: 1140, y: 130 }, data: { label: 'Final Answer', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'goal', target: 'agent', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'agent', target: 'decision', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'decision', target: 'tool-exec', sourceHandle: 'r', targetHandle: 'l', label: 'yes' },
      { id: 'e4', source: 'tool-exec', target: 'observation', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e5', source: 'observation', target: 'agent', sourceHandle: 'b', targetHandle: 't', label: 'feed back', animated: true },
      { id: 'e6', source: 'decision', target: 'final-answer', sourceHandle: 'r', targetHandle: 'l', label: 'no, done' },
    ],
    legend: [
      { kind: 'input', label: 'Goal' },
      { kind: 'agent', label: 'Agent (reasoning)' },
      { kind: 'decision', label: 'Decision' },
      { kind: 'tool', label: 'Tool execution' },
      { kind: 'process', label: 'Observation' },
      { kind: 'output', label: 'Final answer' },
    ],
  },
  nodeDetails: {
    goal: {
      title: 'Goal',
      description: 'The task the agent is trying to accomplish, stated once at the start of the loop.',
      tags: ['input'],
    },
    agent: {
      title: 'Agent (Reasoning)',
      description: 'Decides the next step given the goal and everything observed so far. Re-entered every iteration of the loop.',
      tags: ['loop'],
    },
    decision: {
      title: 'Tool Call Needed?',
      description: 'The agent decides whether it needs to act (call a tool) or has enough information to answer.',
      tags: ['loop'],
    },
    'tool-exec': {
      title: 'Tool Execution',
      description: 'The orchestration layer actually runs the requested tool (an API call, a shell command, a search) outside the model itself.',
      tags: ['action'],
    },
    observation: {
      title: 'Observation',
      description: "The tool's result (or error) is captured and fed back into the agent's context for the next reasoning step.",
      tags: ['action'],
    },
    'final-answer': {
      title: 'Final Answer',
      description: 'The loop exits once the agent judges the goal achieved, ideally also bounded by a hard step/time/cost budget.',
      tags: ['output'],
    },
  },
}
