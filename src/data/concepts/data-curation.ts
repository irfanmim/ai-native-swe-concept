import type { Concept } from '../../types/concept'

export const dataCuration: Concept = {
  meta: {
    slug: 'data-curation',
    title: 'Data Curation for RAG & Eval Sets',
    shortDescription:
      "How the datasets that RAG's corpus and evals' golden set actually get built, cleaned, and kept current, not just assumed to exist.",
    category: 'AI Engineering',
  },
  contentMarkdown: `
## What it is

[RAG](/concepts/rag) assumes a "Document Corpus" and [Evals & Observability](/concepts/evals-observability)
assumes a "Golden Dataset": both treat the dataset as a given input. Data curation is the actual
engineering work of building and maintaining those datasets: sourcing raw material, cleaning it,
labeling it where needed, gating it for quality before it's trusted, and keeping it fresh as reality
changes underneath it.

## Why it matters

Every AI system is downstream of its data: a RAG pipeline retrieving from a stale, duplicate-riddled
corpus will confidently surface wrong or outdated answers no matter how good the retrieval algorithm
is, and a golden eval set with mislabeled or unrepresentative examples will happily give a green
light to a regression. Data curation is unglamorous compared to model or prompt work, but it's
usually the highest-leverage place to invest when quality plateaus.

## How it works

1. **Raw sources**: documents, tickets, transcripts, code, whatever the domain's source of truth is.
2. **Cleaning & dedup**: removing near-duplicate content (which skews retrieval and wastes index
   space), stripping boilerplate/noise, normalizing formatting.
3. **Labeling / annotation**: for eval sets specifically, this means writing or reviewing expected
   answers or scoring criteria; for RAG corpora, it can mean tagging metadata (source, recency,
   trust level) used later for filtering or provenance (see
   [AI Security & Threat Modeling](/concepts/ai-security) on trusting retrieved content).
4. **Quality gate**: a checkpoint before data is trusted: does it meet a minimum bar for accuracy,
   relevance, and freshness? Failing content gets rejected or routed back for fixing rather than
   silently ingested.
5. **Versioning & freshness loop**: datasets aren't static; both the RAG corpus and the golden eval
   set need a recurring process pulling in new raw material and re-running the pipeline, not a
   one-time ingestion.

## Practical techniques

- Treat your golden eval set with the same rigor as production code: version it, review changes to
  it, and know exactly why each example is in there.
- Build deduplication into the pipeline from day one: it's far cheaper to prevent duplicate content
  from entering an index than to clean it out later.
- Add every real production failure to the golden eval set as you discover it: this is what keeps
  evals honest over time instead of stuck testing only what you thought to test upfront.
- Tag provenance and recency on ingested content: "when was this true" and "how much do we trust
  this source" are both things downstream retrieval and guardrail logic need to know.

## Common pitfalls

- Treating data ingestion as a one-time setup step instead of a recurring pipeline: both RAG
  corpora and eval sets go stale.
- No deduplication: near-duplicate chunks crowd out diverse, relevant results in retrieval.
- A golden eval set that only reflects easy, hand-picked cases instead of real production failure
  modes.
- Skipping a quality gate under time pressure: bad data compounds, and the further downstream a bad
  entry is caught, the more expensive it is to trace back and fix.
`.trim(),
  diagram: {
    nodes: [
      { id: 'raw-sources', type: 'stage', position: { x: 0, y: 120 }, data: { label: 'Raw Sources', kind: 'input' } },
      { id: 'cleaning-dedup', type: 'stage', position: { x: 260, y: 120 }, data: { label: 'Cleaning & Dedup', kind: 'process' } },
      { id: 'labeling', type: 'stage', position: { x: 520, y: 120 }, data: { label: 'Labeling / Annotation', kind: 'process' } },
      { id: 'quality-gate', type: 'decision', position: { x: 780, y: 100 }, data: { label: 'Quality Gate', kind: 'decision' } },

      { id: 'rag-corpus', type: 'stage', position: { x: 1060, y: -20 }, data: { label: 'RAG Corpus', kind: 'store' } },
      { id: 'golden-eval-set', type: 'stage', position: { x: 1060, y: 220 }, data: { label: 'Golden Eval Set', kind: 'store' } },
    ],
    edges: [
      { id: 'e1', source: 'raw-sources', target: 'cleaning-dedup', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'cleaning-dedup', target: 'labeling', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'labeling', target: 'quality-gate', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e4', source: 'quality-gate', target: 'rag-corpus', sourceHandle: 'r', targetHandle: 'l', label: 'pass' },
      { id: 'e5', source: 'quality-gate', target: 'golden-eval-set', sourceHandle: 'r', targetHandle: 'l', label: 'pass' },
      { id: 'e6', source: 'quality-gate', target: 'raw-sources', sourceHandle: 'b', targetHandle: 't', label: 'reject / fix', animated: true },
      { id: 'e7', source: 'rag-corpus', target: 'raw-sources', sourceHandle: 'b', targetHandle: 't', label: 'freshness loop', animated: true },
      { id: 'e8', source: 'golden-eval-set', target: 'raw-sources', sourceHandle: 'b', targetHandle: 'l', label: 'freshness loop', animated: true },
    ],
    legend: [
      { kind: 'input', label: 'Raw source' },
      { kind: 'process', label: 'Pipeline step' },
      { kind: 'decision', label: 'Quality gate' },
      { kind: 'store', label: 'Curated dataset' },
    ],
  },
  nodeDetails: {
    'raw-sources': {
      title: 'Raw Sources',
      description: "Documents, tickets, transcripts, code (whatever the domain's source of truth is), before any cleaning.",
      tags: ['input'],
    },
    'cleaning-dedup': {
      title: 'Cleaning & Dedup',
      description: 'Removes near-duplicate content and noise, normalizes formatting: cheap to do here, expensive to fix once ingested.',
      tags: ['pipeline'],
    },
    labeling: {
      title: 'Labeling / Annotation',
      description: 'Writing or reviewing expected answers for eval sets, or tagging metadata like source and trust level for RAG content.',
      tags: ['pipeline'],
    },
    'quality-gate': {
      title: 'Quality Gate',
      description: 'A checkpoint before data is trusted: content that fails gets rejected or routed back for fixing instead of silently ingested.',
      tags: ['gate'],
    },
    'rag-corpus': {
      title: 'RAG Corpus',
      description: "The curated, gated dataset that feeds RAG's ingestion pipeline (see RAG for what happens downstream).",
      tags: ['output'],
    },
    'golden-eval-set': {
      title: 'Golden Eval Set',
      description: 'The curated, gated dataset used for offline evaluation (see Evals & Observability for what happens downstream).',
      tags: ['output'],
    },
  },
}
