import type { Concept } from '../../types/concept'

export const promptCaching: Concept = {
  meta: {
    slug: 'prompt-caching',
    title: 'Prompt Caching',
    shortDescription:
      'Reusing a cached prefix (system prompt, tool definitions, long reference documents) across requests to cut latency and cost.',
    category: 'Foundations',
  },
  contentMarkdown: `
## What it is

Many LLM applications send the **same large prefix** (a system prompt, a set of tool definitions,
a big reference document) on every single request, with only the last few turns actually changing.
Prompt caching lets the provider skip re-processing that unchanged prefix: the first request pays
full price to write it into a cache, and subsequent requests that share the exact same prefix hit
the cache instead of reprocessing it from scratch.

## Why it matters

- **Latency**: skipping prefix reprocessing can cut time-to-first-token substantially, especially
  for large system prompts or long reference documents.
- **Cost**: cached-prefix tokens are typically billed at a steep discount compared to fresh input
  tokens, which matters a lot for high-volume applications with a large shared context.
- **Enables bigger context**: because reusing a big prefix becomes cheap, it becomes practical to
  put more reference material (tool docs, style guides, codebase context) in the system prompt
  without it costing you on every single call.

## How it works

1. **Request 1 (cache write)**: the full prefix is sent and processed normally; the provider stores
   an internal representation of it, keyed by the exact prefix content.
2. **Request 2+ (cache hit)**: as long as the prefix is byte-for-byte identical up to some point, the
   provider reuses the cached representation instead of reprocessing those tokens, and only
   processes what comes after.

The catch is **exactness**: caches are typically prefix-based, so anything that changes the prefix,
even a single character early in the system prompt, invalidates the cache for everything after
that point. This is why structuring prompts with **stable content first, variable content last** is
the key practical technique.

## Practical techniques

- Put system prompt, tool definitions, and static reference material **first**, and put the
  user-specific, per-request content **last**.
- Avoid interpolating timestamps, request IDs, or other unique values into the static prefix.
- Batch requests that share a prefix close together in time: caches typically expire after a short
  idle window.

## Common pitfalls

- Accidentally invalidating the cache by injecting dynamic content (like a timestamp) near the top
  of the prompt.
- Assuming caching is "free": the first request in a session always pays the full write cost.
- Not measuring whether caching is actually landing: cache hit rate is worth tracking as a metric.
`.trim(),
  diagram: {
    nodes: [
      { id: 'cached-prefix', type: 'stage', position: { x: 0, y: 150 }, data: { label: 'Cached Prefix', sublabel: 'system prompt + tools', kind: 'store' } },

      { id: 'req1-rest', type: 'stage', position: { x: 300, y: 0 }, data: { label: 'Request 1: rest of prompt', kind: 'input' } },
      { id: 'req1-llm', type: 'stage', position: { x: 560, y: 0 }, data: { label: 'LLM Call', kind: 'process' } },
      { id: 'req1-cost', type: 'stage', position: { x: 820, y: 0 }, data: { label: 'Full cost + latency', sublabel: 'cache write', kind: 'output' } },

      { id: 'req2-rest', type: 'stage', position: { x: 300, y: 300 }, data: { label: 'Request 2: rest of prompt', kind: 'input' } },
      { id: 'req2-llm', type: 'stage', position: { x: 560, y: 300 }, data: { label: 'LLM Call', kind: 'process' } },
      { id: 'req2-cost', type: 'stage', position: { x: 820, y: 300 }, data: { label: 'Reduced cost + latency', sublabel: 'cache hit', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'cached-prefix', target: 'req1-rest', sourceHandle: 'r', targetHandle: 'l', label: 'write' },
      { id: 'e2', source: 'req1-rest', target: 'req1-llm', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'req1-llm', target: 'req1-cost', sourceHandle: 'r', targetHandle: 'l' },

      { id: 'e4', source: 'cached-prefix', target: 'req2-rest', sourceHandle: 'r', targetHandle: 'l', label: 'reuse' },
      { id: 'e5', source: 'req2-rest', target: 'req2-llm', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e6', source: 'req2-llm', target: 'req2-cost', sourceHandle: 'r', targetHandle: 'l' },
    ],
    legend: [
      { kind: 'store', label: 'Shared cached prefix' },
      { kind: 'input', label: 'Per-request content' },
      { kind: 'process', label: 'Model call' },
      { kind: 'output', label: 'Cost / latency result' },
    ],
  },
  nodeDetails: {
    'cached-prefix': {
      title: 'Cached Prefix',
      description: 'The stable, shared portion of the prompt: system prompt, tool defs, reference docs. Written once, reused many times, as long as it stays byte-identical.',
      tags: ['shared'],
    },
    'req1-rest': {
      title: 'Request 1: Rest of Prompt',
      description: 'The first request in a session, the cache does not exist yet, so this is a cold write.',
      tags: ['request-1'],
    },
    'req1-llm': {
      title: 'LLM Call (cold)',
      description: 'Processes the full prefix plus the rest of the prompt from scratch.',
      tags: ['request-1'],
    },
    'req1-cost': {
      title: 'Full Cost + Latency',
      description: 'Request 1 pays the full processing cost for the prefix, this is the cache write.',
      tags: ['request-1'],
    },
    'req2-rest': {
      title: 'Request 2: Rest of Prompt',
      description: 'A later request reusing the exact same prefix content.',
      tags: ['request-2'],
    },
    'req2-llm': {
      title: 'LLM Call (cached)',
      description: 'Reuses the cached prefix representation and only processes the new content.',
      tags: ['request-2'],
    },
    'req2-cost': {
      title: 'Reduced Cost + Latency',
      description: 'Cached-prefix tokens are billed at a discount and skip reprocessing, faster and cheaper.',
      tags: ['request-2'],
    },
  },
}
