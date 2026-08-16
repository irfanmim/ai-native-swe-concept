import type { Concept } from '../../types/concept'

export const memory: Concept = {
  meta: {
    slug: 'memory',
    title: 'Memory (Short-term, Long-term, Episodic)',
    shortDescription:
      'The different memory stores an AI system draws on beyond the raw context window, and when to reach for each.',
    category: 'Knowledge & Memory',
  },
  contentMarkdown: `
## What it is

The context window is one form of memory, but it's expensive, limited in size, and disappears the
moment the conversation ends. Production AI systems typically layer several *kinds* of memory on top
of it, each suited to a different lifetime and access pattern:

- **Working memory**: the scratchpad for the current task, roughly equivalent to the live context
  window.
- **Episodic memory**: a record of past conversations or sessions, retrievable later ("what did we
  discuss last week?").
- **Long-term / semantic memory**: durable facts and knowledge, often stored in a vector store and
  retrieved via [RAG](/concepts/rag).
- **Procedural memory**: learned patterns of *how* to do something (which tools to use, in what
  order) rather than *what* is true.

## Why it matters

Without external memory, every conversation starts from zero: the system re-derives context it has
already learned, repeats mistakes it has already made, and can't build a durable relationship with a
user or codebase over time. Memory systems are what let an AI assistant get *better* at working with
a specific user or project the longer it's used.

## How it works

An agent doesn't have one memory: it reads from and writes to several stores depending on what it
needs:

- It reads/writes **working memory** constantly, every turn, as its live scratchpad.
- It periodically **writes to episodic memory** (summarizing a session once it ends) and **reads**
  from it when a new session needs history ("recall the last conversation").
- It **queries long-term/semantic memory** for facts, similar to a RAG lookup, and occasionally
  writes new facts into it.
- It **reads procedural memory** to recall successful past strategies, and updates it when a new
  strategy proves reliable.

## Practical techniques

- Don't conflate memory types: a fact that should live in long-term memory doesn't belong crammed
  into every system prompt.
- Summarize before you archive: raw transcripts are expensive to retrieve and re-read; distilled
  summaries are cheaper and more useful.
- Decide explicitly what's worth *writing* to memory at all: not everything needs to persist.

## Common pitfalls

- Treating "memory" as just a bigger context window instead of a set of purpose-built stores.
- No forgetting mechanism: memory that only grows becomes noisy and eventually counterproductive.
- No user control: persistent memory about a user without visibility or an opt-out is a trust
  problem, not just an engineering one.
`.trim(),
  diagram: {
    nodes: [
      { id: 'agent', type: 'agent', position: { x: 400, y: 220 }, data: { label: 'Agent', kind: 'agent' } },
      { id: 'working-memory', type: 'stage', position: { x: 400, y: 0 }, data: { label: 'Working Memory', sublabel: 'scratchpad', kind: 'store' } },
      { id: 'episodic-memory', type: 'stage', position: { x: 780, y: 130 }, data: { label: 'Episodic Memory', sublabel: 'past sessions', kind: 'store' } },
      { id: 'long-term-memory', type: 'stage', position: { x: 780, y: 320 }, data: { label: 'Long-term Memory', sublabel: 'facts, vector store', kind: 'store' } },
      { id: 'procedural-memory', type: 'stage', position: { x: 20, y: 320 }, data: { label: 'Procedural Memory', sublabel: 'learned strategies', kind: 'store' } },
    ],
    edges: [
      { id: 'e1', source: 'agent', target: 'working-memory', sourceHandle: 'b', targetHandle: 't', label: 'read/write', markerStart: 'arrowclosed' },
      { id: 'e2', source: 'agent', target: 'episodic-memory', sourceHandle: 'r', targetHandle: 'l', label: 'read/write', markerStart: 'arrowclosed' },
      { id: 'e3', source: 'agent', target: 'long-term-memory', sourceHandle: 'r', targetHandle: 'l', label: 'read/write', markerStart: 'arrowclosed' },
      { id: 'e4', source: 'agent', target: 'procedural-memory', sourceHandle: 'b', targetHandle: 't', label: 'read/write', markerStart: 'arrowclosed' },
    ],
    legend: [
      { kind: 'agent', label: 'Agent' },
      { kind: 'store', label: 'Memory store' },
    ],
  },
  nodeDetails: {
    agent: {
      title: 'Agent',
      description: 'The active reasoning loop: reads from and writes to each memory store as needed for the current task.',
      tags: ['hub'],
    },
    'working-memory': {
      title: 'Working Memory',
      description: 'The live scratchpad for the current task, closest to the raw context window. Cheap to access, gone when the task ends.',
      tags: ['short-term'],
    },
    'episodic-memory': {
      title: 'Episodic Memory',
      description: 'A record of past sessions or conversations, written as a summary at session end and read back when history is needed.',
      tags: ['long-term'],
    },
    'long-term-memory': {
      title: 'Long-term / Semantic Memory',
      description: 'Durable facts and knowledge, often backed by a vector store and queried similarly to RAG.',
      tags: ['long-term'],
    },
    'procedural-memory': {
      title: 'Procedural Memory',
      description: 'Learned patterns of how to accomplish a task: which tools work, in what sequence, distinct from factual knowledge.',
      tags: ['long-term'],
    },
  },
}
