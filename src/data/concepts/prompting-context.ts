import type { Concept } from '../../types/concept'

export const promptingContext: Concept = {
  meta: {
    slug: 'prompting-context',
    title: 'Prompting & Context Engineering',
    shortDescription:
      'How system prompts, instructions, examples, history, and retrieved context all compete for a finite context window and shape model behavior.',
    category: 'Foundations',
  },
  contentMarkdown: `
## What it is

Every LLM call is built from pieces: a system prompt, task instructions, few-shot examples, prior
conversation turns, and any retrieved reference material. **Context engineering** is the discipline
of deciding what goes into that mix, in what order, and how much of your limited token budget each
piece deserves. Prompting is the micro-skill of phrasing a single instruction well; context
engineering is the macro-skill of assembling the *whole* input the model sees.

## Why it matters

Model behavior is far more sensitive to what's in the context window than most people expect. The
same model with the same question will answer very differently depending on:

- Whether the system prompt states constraints explicitly or leaves them implied.
- Whether relevant examples are present, absent, or contradictory.
- How much irrelevant chat history is dragging the model's attention away from the current ask.
- Where in the context a fact sits: models are measurably better at using information near the
  start or end of a long context than information buried in the middle (the "lost in the middle"
  effect).

Getting this right is often a bigger lever on output quality than switching models.

## How it works

Think of the context window as a fixed-size budget that every input competes for. A typical request
assembles, roughly in this order:

1. **System prompt**: persistent instructions, persona, and hard constraints.
2. **Tool/function definitions**: if the model can call tools, their schemas live here.
3. **Few-shot examples**: demonstrations of the input/output pattern you want.
4. **Conversation history**: prior turns, often truncated or summarized once it gets long.
5. **Retrieved context**: passages pulled in dynamically (see [RAG](/concepts/rag)).
6. **The user's actual query.**

Everything above has to fit under the model's context window limit, and every extra token both
costs money and dilutes the model's attention. Good context engineering actively prunes: summarizing
old turns, deduplicating retrieved chunks, and dropping examples that aren't earning their keep.

## Practical techniques

- **Be explicit, not implicit**: state constraints directly rather than hoping the model infers
  them from tone or a single example.
- **Order matters**: put the most important instructions near the start or the end of the prompt.
- **Show, don't just tell**: one well-chosen example often outperforms a paragraph of description.
- **Budget your tokens**: track how much of the window each section consumes, and treat it like any
  other finite resource.
- **Prune ruthlessly**: stale history and irrelevant retrieved chunks are not neutral; they actively
  compete with the content that matters.

## Common pitfalls

- Stuffing the context window "just in case" instead of curating it.
- Letting conversation history grow unbounded until it crowds out new information.
- Contradicting the system prompt later in the conversation without realizing it.
- Treating prompting as a one-shot art rather than something you iterate on with real examples.
`.trim(),
  diagram: {
    nodes: [
      { id: 'system-prompt', type: 'stage', position: { x: 0, y: 0 }, data: { label: 'System Prompt', kind: 'input' } },
      { id: 'tool-defs', type: 'stage', position: { x: 0, y: 110 }, data: { label: 'Tool Definitions', kind: 'input' } },
      { id: 'few-shot', type: 'stage', position: { x: 0, y: 220 }, data: { label: 'Few-shot Examples', kind: 'input' } },
      { id: 'chat-history', type: 'stage', position: { x: 0, y: 330 }, data: { label: 'Chat History', kind: 'input' } },
      { id: 'retrieved-context', type: 'stage', position: { x: 0, y: 440 }, data: { label: 'Retrieved Context', kind: 'input' } },
      { id: 'user-query', type: 'stage', position: { x: 0, y: 550 }, data: { label: 'User Query', kind: 'input' } },

      { id: 'context-window', type: 'stage', position: { x: 320, y: 260 }, data: { label: 'Context Window', sublabel: 'token budget', kind: 'store' } },
      { id: 'llm', type: 'stage', position: { x: 600, y: 260 }, data: { label: 'LLM', kind: 'process' } },
      { id: 'response', type: 'stage', position: { x: 840, y: 260 }, data: { label: 'Response', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'system-prompt', target: 'context-window', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'tool-defs', target: 'context-window', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'few-shot', target: 'context-window', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e4', source: 'chat-history', target: 'context-window', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e5', source: 'retrieved-context', target: 'context-window', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e6', source: 'user-query', target: 'context-window', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e7', source: 'context-window', target: 'llm', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e8', source: 'llm', target: 'response', sourceHandle: 'r', targetHandle: 'l' },
    ],
    legend: [
      { kind: 'input', label: 'Context source' },
      { kind: 'store', label: 'Budgeted window' },
      { kind: 'process', label: 'Model call' },
      { kind: 'output', label: 'Output' },
    ],
  },
  nodeDetails: {
    'system-prompt': {
      title: 'System Prompt',
      description: 'Persistent persona, constraints, and behavioral rules that apply to the whole conversation.',
      tags: ['static'],
    },
    'tool-defs': {
      title: 'Tool Definitions',
      description: 'Schemas for any tools/functions the model can call. See Structured Outputs & Function Calling.',
      tags: ['static'],
    },
    'few-shot': {
      title: 'Few-shot Examples',
      description: 'Demonstrations of the exact input/output pattern you want, often worth more than paragraphs of instruction.',
      tags: ['static'],
    },
    'chat-history': {
      title: 'Chat History',
      description: 'Prior turns in the conversation. Grows unbounded unless actively truncated or summarized.',
      tags: ['dynamic'],
    },
    'retrieved-context': {
      title: 'Retrieved Context',
      description: 'Passages pulled in dynamically per-query, e.g. from a RAG pipeline.',
      tags: ['dynamic'],
    },
    'user-query': {
      title: 'User Query',
      description: 'The actual question or instruction for this turn.',
      tags: ['dynamic'],
    },
    'context-window': {
      title: 'Context Window',
      description: 'The fixed-size token budget every input above competes for. Ordering and pruning decisions happen here.',
      tags: ['budget'],
    },
    llm: {
      title: 'LLM',
      description: 'Generates a response conditioned on everything assembled into the context window.',
      tags: ['model'],
    },
    response: {
      title: 'Response',
      description: 'The model output, only as good as the context that produced it.',
      tags: ['output'],
    },
  },
}
