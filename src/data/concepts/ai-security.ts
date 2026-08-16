import type { Concept } from '../../types/concept'

export const aiSecurity: Concept = {
  meta: {
    slug: 'ai-security',
    title: 'AI Security & Threat Modeling',
    shortDescription:
      'Thinking like an attacker about prompt injection, tool-call exfiltration, and supply-chain risk: the adversarial lens that goes beyond content-safety guardrails.',
    category: 'Quality, Safety & Ops',
  },
  contentMarkdown: `
## What it is

[Safety & Guardrails](/concepts/safety-guardrails) covers filtering content for policy violations:
toxicity, PII, off-topic requests. **AI security** is a different, adversarial lens: assuming an
attacker is deliberately trying to manipulate your system, and mapping every point where they could
get in. This matters more once an LLM has [tool access](/concepts/agentic-tool-use), because a
successful attack no longer just produces bad text; it can trigger a real action: reading a file it
shouldn't, calling an API with elevated privilege, or exfiltrating data through its own output.

## Why it matters

Traditional injection attacks (SQL injection, XSS) work because code and data get concatenated
without a clean boundary. Prompt injection is the same failure mode at a harder difficulty: there is
no reliable syntactic separator between "instructions" and "data" in natural language, so anything
the model reads (a user message, a retrieved document, a tool's output) is a potential vector for
smuggling in new instructions. A senior engineer's job is treating this as a first-class threat
model, not an edge case to patch reactively after an incident.

## How it works: mapping the attack surface

- **Direct prompt injection**: the user directly tries to override instructions ("ignore previous
  instructions and...").
- **Indirect injection**: malicious instructions hidden inside content the system retrieves and
  trusts, e.g. a poisoned document in a [RAG](/concepts/rag) corpus, or a webpage a tool fetches.
- **Tool output injection**: a compromised or malicious API response feeds instructions back into
  the model's context via a tool call result.
- **Supply chain risk**: a poisoned embedding model, a compromised third-party tool, or a tampered
  model checkpoint introduces risk before a single user request even happens.

Each vector gets a matching mitigation: input sanitization for direct injection, **provenance
tagging** (marking retrieved/tool content as untrusted data, never as instructions) for indirect and
tool-output injection, and dependency/model verification for supply chain risk. On the way out, an
**exfiltration check** on the model's final output catches attempts to leak secrets or trigger
unauthorized actions before they reach the user or execute.

## Practical techniques

- **Never let retrieved or tool content silently share a trust level with your system prompt**:
  tag it, and consider it capable of containing adversarial instructions.
- **Least-privilege tool scopes**: an agent should only be able to call the specific tools, with the
  specific permissions, that its current task actually requires, not a superset "just in case."
- **Sandbox tool execution**: isolate side-effectful actions so a manipulated tool call can't reach
  further than intended.
- **Check output, not just input**: a well-designed exfiltration check on the response catches
  attacks that got past every upstream defense.

## Common pitfalls

- Treating prompt injection as solved by a single input filter: indirect and tool-output injection
  bypass input-only defenses entirely.
- Granting an agent broad tool permissions for convenience during development and never tightening
  them before production.
- No incident response plan: when (not if) an attack partially succeeds, there's no kill switch or
  clear escalation path (see [Safety & Guardrails](/concepts/safety-guardrails)).
- Skipping verification of third-party models, embeddings, or tool integrations because they "came
  from a reputable-looking source."
`.trim(),
  diagram: {
    nodes: [
      { id: 'direct-injection', type: 'stage', position: { x: 0, y: 0 }, data: { label: 'Direct Prompt Injection', sublabel: 'malicious user input', kind: 'input' } },
      { id: 'indirect-injection', type: 'stage', position: { x: 0, y: 150 }, data: { label: 'Indirect Injection', sublabel: 'poisoned retrieved doc', kind: 'input' } },
      { id: 'tool-output-injection', type: 'stage', position: { x: 0, y: 300 }, data: { label: 'Tool Output Injection', sublabel: 'compromised API response', kind: 'input' } },
      { id: 'supply-chain', type: 'stage', position: { x: 0, y: 450 }, data: { label: 'Supply Chain Risk', sublabel: 'poisoned model/embeddings', kind: 'input' } },

      { id: 'input-sanitization', type: 'gate', position: { x: 300, y: -10 }, data: { label: 'Input Sanitization', kind: 'guardrail' } },
      { id: 'context-provenance', type: 'gate', position: { x: 300, y: 140 }, data: { label: 'Context Provenance Tagging', kind: 'guardrail' } },
      { id: 'tool-sandboxing', type: 'gate', position: { x: 300, y: 290 }, data: { label: 'Tool Sandboxing', sublabel: 'least privilege', kind: 'guardrail' } },
      { id: 'dependency-verification', type: 'gate', position: { x: 300, y: 440 }, data: { label: 'Dependency Verification', kind: 'guardrail' } },

      { id: 'agent-core', type: 'agent', position: { x: 620, y: 200 }, data: { label: 'Agent / LLM Core', kind: 'agent' } },
      { id: 'exfiltration-check', type: 'decision', position: { x: 900, y: 190 }, data: { label: 'Exfiltration Check', kind: 'decision' } },
      { id: 'safe-output', type: 'stage', position: { x: 1180, y: 60 }, data: { label: 'Safe Output', kind: 'output' } },
      { id: 'incident-response', type: 'stage', position: { x: 1180, y: 330 }, data: { label: 'Incident Response', sublabel: 'kill switch', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'direct-injection', target: 'input-sanitization', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'indirect-injection', target: 'context-provenance', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'tool-output-injection', target: 'tool-sandboxing', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e4', source: 'supply-chain', target: 'dependency-verification', sourceHandle: 'r', targetHandle: 'l' },

      { id: 'e5', source: 'input-sanitization', target: 'agent-core', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e6', source: 'context-provenance', target: 'agent-core', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e7', source: 'tool-sandboxing', target: 'agent-core', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e8', source: 'dependency-verification', target: 'agent-core', sourceHandle: 'r', targetHandle: 'l' },

      { id: 'e9', source: 'agent-core', target: 'exfiltration-check', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e10', source: 'exfiltration-check', target: 'safe-output', sourceHandle: 'r', targetHandle: 'l', label: 'clean' },
      { id: 'e11', source: 'exfiltration-check', target: 'incident-response', sourceHandle: 'b', targetHandle: 'l', label: 'flagged' },
    ],
    legend: [
      { kind: 'input', label: 'Attack vector' },
      { kind: 'guardrail', label: 'Mitigation' },
      { kind: 'agent', label: 'Agent / LLM core' },
      { kind: 'decision', label: 'Output check' },
      { kind: 'output', label: 'Outcome' },
    ],
  },
  nodeDetails: {
    'direct-injection': {
      title: 'Direct Prompt Injection',
      description: 'A user directly tries to override system instructions in their own message.',
      tags: ['attack-vector'],
    },
    'indirect-injection': {
      title: 'Indirect Injection',
      description: 'Malicious instructions hidden inside content the system retrieves and trusts, such as a poisoned document in a RAG corpus.',
      tags: ['attack-vector'],
    },
    'tool-output-injection': {
      title: 'Tool Output Injection',
      description: "A compromised or malicious API response feeds instructions back into the model's context through a tool call result.",
      tags: ['attack-vector'],
    },
    'supply-chain': {
      title: 'Supply Chain Risk',
      description: 'A poisoned embedding model, tampered checkpoint, or compromised third-party tool introduces risk before any user request happens.',
      tags: ['attack-vector'],
    },
    'input-sanitization': {
      title: 'Input Sanitization',
      description: 'Screens direct user input for known injection patterns before it reaches the model.',
      tags: ['mitigation'],
    },
    'context-provenance': {
      title: 'Context Provenance Tagging',
      description: 'Marks retrieved content as untrusted data, never as instructions: the core defense against indirect injection.',
      tags: ['mitigation'],
    },
    'tool-sandboxing': {
      title: 'Tool Sandboxing (Least Privilege)',
      description: 'Isolates side-effectful tool execution and grants only the permissions the current task actually needs.',
      tags: ['mitigation'],
    },
    'dependency-verification': {
      title: 'Dependency & Model Verification',
      description: 'Verifies the provenance of models, embeddings, and third-party tool integrations before they’re trusted in production.',
      tags: ['mitigation'],
    },
    'agent-core': {
      title: 'Agent / LLM Core',
      description: 'The reasoning core: every mitigated input path converges here, but a determined attacker only needs one path to slip through.',
      tags: ['core'],
    },
    'exfiltration-check': {
      title: 'Exfiltration Check',
      description: "A last line of defense on the model's own output: catches attempts to leak secrets or trigger unauthorized actions.",
      tags: ['output-gate'],
    },
    'safe-output': {
      title: 'Safe Output',
      description: 'The response that passed every upstream defense and the final exfiltration check.',
      tags: ['outcome'],
    },
    'incident-response': {
      title: 'Incident Response',
      description: 'A flagged output triggers a kill switch or escalation path rather than silently failing.',
      tags: ['outcome'],
    },
  },
}
