import type { Concept } from '../../types/concept'

export const rag: Concept = {
  meta: {
    slug: 'rag',
    title: 'Retrieval-Augmented Generation (RAG)',
    shortDescription:
      'Grounding LLM answers in externally retrieved knowledge instead of relying purely on what the model memorized during training.',
    category: 'Knowledge & Memory',
  },
  contentMarkdown: `
## What it is

Retrieval-Augmented Generation (RAG) pairs an LLM with a search step over your own data. Instead of
asking the model to answer purely from what it memorized during training, you first **retrieve**
relevant passages from a knowledge base and **inject them into the prompt** as context. The model
then generates its answer grounded in that retrieved material.

## Why it matters

- **Freshness**: model weights are frozen at training time; RAG lets you answer questions about
  data that changed yesterday, or that's private to your organization, without retraining anything.
- **Attribution**: because the answer is built from retrieved chunks, you can cite sources and let
  users verify claims, which is much harder with pure parametric recall.
- **Cost**: updating a vector index is far cheaper than fine-tuning a model every time your
  underlying knowledge changes.
- **Hallucination reduction**: grounding the model in real text measurably reduces (though does not
  eliminate) confidently-wrong answers, especially for long-tail or niche facts.

## How it works

RAG has two independent pipelines that share one component, the vector store:

1. **Ingestion (offline, runs whenever your data changes)**: documents are split into chunks sized
   to fit comfortably in a retrieval window, each chunk is turned into an embedding vector by an
   embedding model, and the vectors are written into a vector store alongside the original text.
2. **Query (online, runs per user request)**: the user's query is embedded with the same embedding
   model, the vector store is searched for the nearest chunks (top-k similarity search), the results
   are optionally **re-ranked** with a more precise (and more expensive) model, assembled into a
   context block, and handed to the LLM along with the original question.

The vector store itself (embedding model choice, exact vs. approximate search, hybrid retrieval)
is its own deep topic; see [Embeddings & Vector Search Internals](/concepts/embeddings-vector-search).

The diagram below shows exactly this: an ingestion lane and a query lane converging at the vector
store, then flowing through retrieval, re-ranking, and context assembly into the final LLM call.

## RAG vs. fine-tuning vs. long context

RAG is not the only way to give a model access to more knowledge: see
[Fine-tuning vs Prompting vs RAG](/concepts/fine-tuning-vs-rag) for a decision framework. As a rule
of thumb: reach for RAG when the problem is **"the model doesn't know this fact"**, not
**"the model doesn't behave this way."**

## Common pitfalls

- **Chunking too coarse or too fine**: huge chunks waste context budget and dilute relevance;
  tiny chunks lose surrounding context needed to make sense of a passage.
- **No re-ranking**: raw vector similarity is a decent but noisy first pass; skipping re-ranking
  often means marginally-relevant chunks crowd out the best one.
- **Stale indexes**: RAG is only as fresh as your last ingestion run; treat the ingestion pipeline
  as a first-class piece of production infrastructure, not a one-off script (see
  [Data Curation for RAG & Eval Sets](/concepts/data-curation)).
- **No citations**: surfacing which chunk supported which claim is what makes RAG trustworthy;
  skipping it throws away one of its biggest advantages over plain fine-tuning.
`.trim(),
  diagram: {
    nodes: [
      { id: 'doc-corpus', type: 'stage', position: { x: 0, y: 0 }, data: { label: 'Document Corpus', kind: 'input' } },
      { id: 'chunking', type: 'stage', position: { x: 220, y: 0 }, data: { label: 'Chunking', kind: 'process' } },
      { id: 'embedding-model', type: 'stage', position: { x: 440, y: 0 }, data: { label: 'Embedding Model', kind: 'tool' } },

      { id: 'user-query', type: 'stage', position: { x: 0, y: 220 }, data: { label: 'User Query', kind: 'input' } },
      { id: 'query-embed', type: 'stage', position: { x: 220, y: 220 }, data: { label: 'Query Embedding', kind: 'process' } },

      { id: 'vector-store', type: 'stage', position: { x: 660, y: 110 }, data: { label: 'Vector Store', kind: 'store' } },
      { id: 'retrieval', type: 'stage', position: { x: 900, y: 110 }, data: { label: 'Retrieval (top-k)', kind: 'process' } },
      { id: 'rerank', type: 'stage', position: { x: 1140, y: 110 }, data: { label: 'Re-rank', kind: 'process' } },
      { id: 'context-assembly', type: 'stage', position: { x: 1380, y: 110 }, data: { label: 'Context Assembly', kind: 'process' } },
      { id: 'llm', type: 'stage', position: { x: 1620, y: 110 }, data: { label: 'LLM', kind: 'process' } },
      { id: 'answer', type: 'stage', position: { x: 1860, y: 110 }, data: { label: 'Grounded Answer', sublabel: '+ citations', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'doc-corpus', target: 'chunking', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'chunking', target: 'embedding-model', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'embedding-model', target: 'vector-store', sourceHandle: 'r', targetHandle: 'l', label: 'write' },
      { id: 'e4', source: 'user-query', target: 'query-embed', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e5', source: 'query-embed', target: 'vector-store', sourceHandle: 'r', targetHandle: 'l', label: 'search' },
      { id: 'e6', source: 'vector-store', target: 'retrieval', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e7', source: 'retrieval', target: 'rerank', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e8', source: 'rerank', target: 'context-assembly', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e9', source: 'context-assembly', target: 'llm', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e10', source: 'llm', target: 'answer', sourceHandle: 'r', targetHandle: 'l' },
    ],
    legend: [
      { kind: 'input', label: 'Input' },
      { kind: 'process', label: 'Processing step' },
      { kind: 'tool', label: 'Model / tool' },
      { kind: 'store', label: 'Data store' },
      { kind: 'output', label: 'Output' },
    ],
  },
  nodeDetails: {
    'doc-corpus': {
      title: 'Document Corpus',
      description:
        'Your raw source material: docs, tickets, PDFs, code, wikis. This is what gets kept fresh so retrieval reflects reality.',
      tags: ['ingestion'],
    },
    chunking: {
      title: 'Chunking',
      description:
        'Splits documents into retrieval-sized passages. Chunk size and overlap trade off context completeness against retrieval precision.',
      tags: ['ingestion'],
    },
    'embedding-model': {
      title: 'Embedding Model',
      description:
        'Converts text into a dense vector so semantic similarity can be computed with math (cosine distance) instead of keyword matching.',
      tags: ['ingestion', 'model'],
    },
    'user-query': {
      title: 'User Query',
      description: 'The question as typed by the user, before any preprocessing or rewriting.',
      tags: ['query'],
    },
    'query-embed': {
      title: 'Query Embedding',
      description:
        'The same embedding model used at ingestion time embeds the query, so it lands in the same vector space as the stored chunks.',
      tags: ['query', 'model'],
    },
    'vector-store': {
      title: 'Vector Store',
      description:
        'A database optimized for nearest-neighbor search over embeddings. Written to during ingestion, read from during query, the meeting point of both pipelines.',
      tags: ['store'],
    },
    retrieval: {
      title: 'Retrieval (top-k)',
      description:
        'Returns the k chunks whose embeddings are closest to the query embedding. k is a tunable knob: too small misses context, too large drowns the LLM in noise.',
      tags: ['query'],
    },
    rerank: {
      title: 'Re-rank',
      description:
        'A slower, more accurate cross-encoder model re-scores the top-k candidates. Cheap first pass (vector search) + precise second pass (re-ranker) beats either alone.',
      tags: ['query', 'model'],
    },
    'context-assembly': {
      title: 'Context Assembly',
      description:
        'Formats the surviving chunks (often with source metadata) into the block of context that gets inserted into the prompt.',
      tags: ['query'],
    },
    llm: {
      title: 'LLM',
      description:
        'Generates the answer conditioned on the user query plus the assembled context, rather than on its parametric memory alone.',
      tags: ['model'],
    },
    answer: {
      title: 'Grounded Answer + Citations',
      description:
        'The final response, ideally with pointers back to which retrieved chunk supported which claim so a user can verify it.',
      tags: ['output'],
    },
  },
}
