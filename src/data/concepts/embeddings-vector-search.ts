import type { Concept } from '../../types/concept'

export const embeddingsVectorSearch: Concept = {
  meta: {
    slug: 'embeddings-vector-search',
    title: 'Embeddings & Vector Search Internals',
    shortDescription:
      'What actually happens inside the "Vector Store" step of RAG: embedding model choice, exact vs. approximate search, indexing algorithms, and hybrid search.',
    category: 'AI Engineering',
  },
  contentMarkdown: `
## What it is

[RAG](/concepts/rag) treats the vector store as a single box: embed, write, search. Building or
tuning that box yourself means understanding what's inside it: which embedding model to use, how
similarity search actually finds nearest neighbors at scale, and when to combine it with old-school
keyword search rather than relying on vectors alone.

## Why it matters

The retrieval step is usually the ceiling on RAG quality: a perfect prompt can't compensate for the
wrong chunk never being retrieved in the first place. Two systems that look identical from the
outside (same LLM, same prompt) can perform very differently depending on embedding model fit, index
choice, and whether pure semantic search is even the right tool for a given query. This is the layer
where an AI engineer's choices, not the LLM's, determine most of the quality ceiling.

## How it works

- **Embedding model choice**: general-purpose embedding models work fine for broad domains, but
  domain-specific text (legal, medical, code) often benefits from a model tuned or fine-tuned for
  that domain. Dimensionality is a tradeoff too: higher-dimensional embeddings capture more nuance
  but cost more to store and search.
- **Exact search**: brute-force nearest-neighbor comparison against every vector. Perfectly
  accurate, but doesn't scale past roughly hundreds of thousands of vectors before latency suffers.
- **Approximate nearest neighbor (ANN) search**: trades a small amount of accuracy for large
  speedups at scale, via algorithms like **HNSW** (a navigable graph structure, fast and memory-
  hungry) or **IVF+PQ** (clusters vectors into cells and compresses them, more memory-efficient at
  larger scale).
- **Quantization**: compresses vector representations (e.g. float32 → int8) to cut memory and
  speed up comparisons, at a small accuracy cost, often worthwhile once an index grows large.
- **Hybrid search**: pure vector similarity misses exact keyword matches (product codes, names,
  acronyms) that traditional keyword search (BM25) catches easily. Fusing both, running each and
  combining/re-ranking the results, consistently outperforms either alone in practice.

## Practical techniques

- Benchmark embedding models on *your* data and query patterns, not published leaderboards: domain
  fit matters more than a generic benchmark score.
- Start with exact search during prototyping; only reach for ANN once scale actually demands it:
  it's strictly more complex to tune and debug.
- Default to hybrid search for anything with exact-match-sensitive content (IDs, names, jargon):
  pure vector search will quietly under-perform there without an obvious error.
- Re-embed and re-index when you change embedding models: old vectors are not compatible with a new
  model's embedding space.

## Common pitfalls

- Assuming a bigger/newer embedding model is automatically better for your specific domain without
  testing.
- Reaching for ANN indexing before it's needed, adding tuning complexity (recall/latency knobs) for
  a dataset small enough that exact search would have been simpler and just as fast.
- Mixing embeddings from two different models in the same index: similarity comparisons across
  different embedding spaces are meaningless.
- Ignoring keyword search entirely and assuming semantic search alone is "smarter": it isn't for
  exact-match queries.
`.trim(),
  diagram: {
    nodes: [
      { id: 'query', type: 'stage', position: { x: 0, y: 220 }, data: { label: 'Query', kind: 'input' } },
      { id: 'embed', type: 'stage', position: { x: 240, y: 220 }, data: { label: 'Embed', kind: 'process' } },

      { id: 'exact-search', type: 'stage', position: { x: 520, y: 0 }, data: { label: 'Exact Search', sublabel: 'brute-force', kind: 'tool' } },
      { id: 'ann-search', type: 'decision', position: { x: 520, y: 180 }, data: { label: 'Approximate (ANN)?', kind: 'decision' } },
      { id: 'hnsw', type: 'stage', position: { x: 800, y: 100 }, data: { label: 'HNSW', sublabel: 'graph index', kind: 'tool' } },
      { id: 'ivf-pq', type: 'stage', position: { x: 800, y: 260 }, data: { label: 'IVF + PQ', sublabel: 'quantized', kind: 'tool' } },
      { id: 'keyword-search', type: 'stage', position: { x: 520, y: 440 }, data: { label: 'Keyword Search', sublabel: 'BM25', kind: 'tool' } },

      { id: 'hybrid-fusion', type: 'stage', position: { x: 1080, y: 220 }, data: { label: 'Hybrid Fusion', kind: 'process' } },
      { id: 'ranked-results', type: 'stage', position: { x: 1340, y: 220 }, data: { label: 'Ranked Results', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'query', target: 'embed', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'embed', target: 'exact-search', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'embed', target: 'ann-search', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e4', source: 'ann-search', target: 'hnsw', sourceHandle: 'r', targetHandle: 'l', label: 'graph' },
      { id: 'e5', source: 'ann-search', target: 'ivf-pq', sourceHandle: 'r', targetHandle: 'l', label: 'cluster + compress' },
      { id: 'e6', source: 'query', target: 'keyword-search', sourceHandle: 'b', targetHandle: 'l' },

      { id: 'e7', source: 'exact-search', target: 'hybrid-fusion', sourceHandle: 'r', targetHandle: 't' },
      { id: 'e8', source: 'hnsw', target: 'hybrid-fusion', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e9', source: 'ivf-pq', target: 'hybrid-fusion', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e10', source: 'keyword-search', target: 'hybrid-fusion', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e11', source: 'hybrid-fusion', target: 'ranked-results', sourceHandle: 'r', targetHandle: 'l' },
    ],
    legend: [
      { kind: 'input', label: 'Query' },
      { kind: 'process', label: 'Processing step' },
      { kind: 'decision', label: 'Search strategy' },
      { kind: 'tool', label: 'Search method' },
      { kind: 'output', label: 'Results' },
    ],
  },
  nodeDetails: {
    query: {
      title: 'Query',
      description: 'The incoming search query, before any embedding or search strategy is applied.',
      tags: ['input'],
    },
    embed: {
      title: 'Embed',
      description: 'Converts the query into a vector using the same embedding model the corpus was indexed with.',
      tags: ['model'],
    },
    'exact-search': {
      title: 'Exact Search',
      description: 'Brute-force comparison against every stored vector: perfectly accurate, but doesn’t scale past roughly hundreds of thousands of vectors.',
      tags: ['method'],
    },
    'ann-search': {
      title: 'Approximate (ANN)?',
      description: 'The scale decision: once exact search is too slow, approximate nearest-neighbor algorithms trade a little accuracy for a lot of speed.',
      tags: ['decision'],
    },
    hnsw: {
      title: 'HNSW',
      description: 'A navigable graph structure for fast approximate search: fast queries, more memory-hungry than IVF+PQ.',
      tags: ['ann'],
    },
    'ivf-pq': {
      title: 'IVF + PQ',
      description: 'Clusters vectors into cells and compresses them (product quantization): more memory-efficient at very large scale, at some accuracy cost.',
      tags: ['ann'],
    },
    'keyword-search': {
      title: 'Keyword Search (BM25)',
      description: 'Traditional term-based search: catches exact matches (IDs, names, jargon) that pure semantic search can miss.',
      tags: ['method'],
    },
    'hybrid-fusion': {
      title: 'Hybrid Fusion',
      description: 'Combines and re-ranks results from vector and keyword search: consistently outperforms either alone in practice.',
      tags: ['fusion'],
    },
    'ranked-results': {
      title: 'Ranked Results',
      description: 'The final ordered result set handed to the next stage of the RAG pipeline.',
      tags: ['output'],
    },
  },
}
