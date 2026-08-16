import type { Concept } from '../../types/concept'

export const safetyGuardrails: Concept = {
  meta: {
    slug: 'safety-guardrails',
    title: 'Safety & Guardrails',
    shortDescription:
      'Layered defenses around model input and output (filtering, policy checks, and human escalation) for when the model gets it wrong.',
    category: 'Quality, Safety & Ops',
  },
  contentMarkdown: `
## What it is

Guardrails are the checks placed **around** an LLM, not inside it, that catch problems the model
itself might miss: malicious inputs (prompt injection, jailbreak attempts), sensitive data leaking
into or out of the model, and outputs that are unsafe, off-policy, or simply wrong in a way that
matters. They form a layered pipeline: checks before the model runs, and checks after.

This is the *policy* layer: content filtering and business rules. For the adversarial lens on top
of it, actively threat-modeling how an attacker could defeat these checks, see
[AI Security & Threat Modeling](/concepts/ai-security).

## Why it matters

You cannot fully guarantee an LLM's behavior through prompting alone: it can be manipulated by
adversarial input, and it can generate plausible-sounding but harmful or false output on its own.
Guardrails are the safety net that assumes the model *will* sometimes get it wrong, and catches that
before it reaches a user or triggers a consequential action.

## How it works

1. **Input guardrail**: screens the incoming request before it reaches the model, detecting PII
   that shouldn't be sent, known jailbreak patterns, or requests clearly out of policy scope. Blocked
   requests can be rejected or routed to a human.
2. **LLM**: processes the (cleared) request normally.
3. **Output guardrail**: screens the model's response before it's returned, checking for toxicity,
   leaked sensitive data, or signs of hallucination on high-stakes claims.
4. **Policy check**: a final, often more holistic check against business/compliance rules specific
   to your domain.
5. **Human escalation**: a side branch that any of the above stages can route into when a case is
   ambiguous, high-stakes, or blocked outright, rather than silently failing or guessing.

## Practical techniques

- Layer guardrails rather than relying on one big check: input and output filtering catch different
  failure modes.
- Make escalation a first-class path, not an afterthought: a well-designed "hand this to a human"
  branch is often what makes an AI system safe to deploy for consequential decisions at all.
- Log every guardrail trigger: this data is essential for tuning thresholds and understanding real
  attack/failure patterns over time (see [Evals & Observability](/concepts/evals-observability)).

## Common pitfalls

- Only checking output, not input: many attacks (prompt injection) are only preventable by
  screening what goes *into* the model.
- Guardrails so strict they block a large share of legitimate requests, pushing users to route
  around them.
- No escalation path: a hard block with no human fallback turns a recoverable situation into a
  dead end for the user.
`.trim(),
  diagram: {
    nodes: [
      { id: 'user-input', type: 'stage', position: { x: 0, y: 60 }, data: { label: 'User Input', kind: 'input' } },
      { id: 'input-guardrail', type: 'gate', position: { x: 260, y: 40 }, data: { label: 'Input Guardrail', sublabel: 'PII / jailbreak filter', kind: 'guardrail' } },
      { id: 'llm', type: 'stage', position: { x: 540, y: 60 }, data: { label: 'LLM', kind: 'process' } },
      { id: 'output-guardrail', type: 'gate', position: { x: 800, y: 40 }, data: { label: 'Output Guardrail', sublabel: 'toxicity / hallucination filter', kind: 'guardrail' } },
      { id: 'policy-check', type: 'decision', position: { x: 1080, y: 40 }, data: { label: 'Policy Check', kind: 'decision' } },
      { id: 'output', type: 'stage', position: { x: 1340, y: -60 }, data: { label: 'Output', kind: 'output' } },
      { id: 'human-escalation', type: 'stage', position: { x: 700, y: 300 }, data: { label: 'Human Escalation', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'user-input', target: 'input-guardrail', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'input-guardrail', target: 'llm', sourceHandle: 'r', targetHandle: 'l', label: 'pass' },
      { id: 'e3', source: 'input-guardrail', target: 'human-escalation', sourceHandle: 'b', targetHandle: 't', label: 'blocked' },
      { id: 'e4', source: 'llm', target: 'output-guardrail', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e5', source: 'output-guardrail', target: 'policy-check', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e6', source: 'policy-check', target: 'output', sourceHandle: 'r', targetHandle: 'l', label: 'pass' },
      { id: 'e7', source: 'policy-check', target: 'human-escalation', sourceHandle: 'b', targetHandle: 't', label: 'fail' },
    ],
    legend: [
      { kind: 'input', label: 'Input' },
      { kind: 'guardrail', label: 'Guardrail' },
      { kind: 'process', label: 'Model call' },
      { kind: 'decision', label: 'Policy check' },
      { kind: 'output', label: 'Output / escalation' },
    ],
  },
  nodeDetails: {
    'user-input': {
      title: 'User Input',
      description: 'The raw incoming request, before any safety screening.',
      tags: ['input'],
    },
    'input-guardrail': {
      title: 'Input Guardrail',
      description: 'Screens for PII, jailbreak/prompt-injection patterns, and out-of-scope requests before the model ever sees them.',
      tags: ['guardrail'],
    },
    llm: {
      title: 'LLM',
      description: 'Processes the cleared request. Guardrails assume this step can still produce a bad output even after input screening.',
      tags: ['model'],
    },
    'output-guardrail': {
      title: 'Output Guardrail',
      description: "Screens the model's response for toxicity, leaked sensitive data, or signs of hallucination before it's returned.",
      tags: ['guardrail'],
    },
    'policy-check': {
      title: 'Policy Check',
      description: 'A final, often domain-specific check against business or compliance rules.',
      tags: ['gate'],
    },
    output: {
      title: 'Output',
      description: 'The response that actually reaches the user, having passed every layer.',
      tags: ['output'],
    },
    'human-escalation': {
      title: 'Human Escalation',
      description: 'The safety valve: ambiguous, high-stakes, or blocked cases route here instead of a silent failure or a risky guess.',
      tags: ['escalation'],
    },
  },
}
