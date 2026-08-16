import type { Concept } from '../../types/concept'

export const modelServing: Concept = {
  meta: {
    slug: 'model-serving',
    title: 'Model Serving & Inference Optimization',
    shortDescription:
      'The serving-layer mechanics once you run or tune inference yourself: batching, KV-cache reuse, quantization, and streaming.',
    category: 'AI Engineering',
  },
  contentMarkdown: `
## What it is

[Cost, Latency & Model Selection](/concepts/cost-latency-tradeoffs) is about *which* model to call
through an API. Model serving is a layer deeper: the engineering that makes inference itself fast
and efficient, whether that's tuning a self-hosted model or understanding what a managed API is
doing under the hood. It's the difference between choosing a car and understanding the engine.

## Why it matters

Inference cost and latency at scale are dominated by serving-layer decisions, not just model choice:
two teams running the identical model can see very different throughput and cost per token
depending on batching strategy, cache reuse, and quantization. For an AI engineer operating
self-hosted or fine-tuned models, these decisions are directly in scope, and even teams using
managed APIs benefit from understanding them, because they explain *why* certain usage patterns
(e.g. reusing a stable prompt prefix) are cheaper.

## How it works

1. **Batching queue**: incoming requests are grouped so the GPU processes several requests
   together instead of one at a time, dramatically improving throughput at some latency cost per
   individual request.
2. **Inference engine**: runs the actual forward pass. A **KV cache** stores intermediate attention
   state from previous tokens so each new token doesn't require recomputing the entire sequence from
   scratch; this is also the mechanism behind [prompt caching](/concepts/prompt-caching) at the API
   level.
3. **Quantized weights**: running the model at lower numerical precision (e.g. int8 or int4 instead
   of float16) cuts memory footprint and speeds up computation, at a small, usually acceptable,
   quality cost.
4. **Streamed tokens**: sending tokens to the client as they're generated rather than waiting for
   the full response dramatically improves perceived latency for interactive use cases.

The upstream decision that shapes all of this: **self-host vs. managed API**. Self-hosting gives
full control over these knobs (and can be cheaper at high, steady volume) but requires owning GPU
infrastructure and the engineering to tune it; a managed API hands all of this complexity to the
provider at a per-token price.

## Practical techniques

- Measure throughput and latency under realistic concurrent load, not single-request benchmarks:
  batching effects only show up under real traffic patterns.
- Reuse stable prompt prefixes across requests wherever possible: it's what lets both self-hosted
  KV-cache reuse and managed [prompt caching](/concepts/prompt-caching) actually pay off.
- Quantize incrementally and re-evaluate quality at each step: a good quantization scheme is often
  close to free, but "free" needs verifying per model and task, not assumed.
- Stream by default for any interactive, user-facing use case: the UX improvement is usually larger
  than the engineering cost of implementing it.

## Common pitfalls

- Benchmarking inference speed with a single sequential request, missing the throughput gains (and
  per-request latency cost) that batching introduces under real load.
- Self-hosting for control without the volume to justify the fixed infrastructure cost: often more
  expensive than a managed API below a certain scale.
- Quantizing without re-running evals: a "small" precision drop can matter more for some tasks
  (precise numeric reasoning, code) than others.
- Not streaming responses in an interactive product, leaving users staring at a blank screen for the
  full generation time.
`.trim(),
  diagram: {
    nodes: [
      { id: 'incoming-requests', type: 'stage', position: { x: 0, y: 120 }, data: { label: 'Incoming Requests', kind: 'input' } },
      { id: 'self-host-decision', type: 'decision', position: { x: 260, y: 100 }, data: { label: 'Self-host or Managed?', kind: 'decision' } },
      { id: 'batching-queue', type: 'stage', position: { x: 560, y: 0 }, data: { label: 'Batching Queue', kind: 'process' } },
      { id: 'managed-api', type: 'stage', position: { x: 560, y: 280 }, data: { label: 'Managed API', kind: 'tool' } },

      { id: 'inference-engine', type: 'stage', position: { x: 820, y: 0 }, data: { label: 'Inference Engine', kind: 'process' } },
      { id: 'kv-cache', type: 'stage', position: { x: 820, y: -150 }, data: { label: 'KV Cache', kind: 'store' } },
      { id: 'quantized-weights', type: 'stage', position: { x: 1080, y: 0 }, data: { label: 'Quantized Weights', kind: 'tool' } },
      { id: 'streamed-tokens', type: 'stage', position: { x: 1340, y: 0 }, data: { label: 'Streamed Tokens', kind: 'process' } },
      { id: 'response', type: 'stage', position: { x: 1340, y: 280 }, data: { label: 'Response', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'incoming-requests', target: 'self-host-decision', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'self-host-decision', target: 'batching-queue', sourceHandle: 'r', targetHandle: 'l', label: 'self-host' },
      { id: 'e3', source: 'self-host-decision', target: 'managed-api', sourceHandle: 'b', targetHandle: 'l', label: 'managed' },
      { id: 'e4', source: 'batching-queue', target: 'inference-engine', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e5', source: 'kv-cache', target: 'inference-engine', sourceHandle: 'b', targetHandle: 't', markerStart: 'arrowclosed' },
      { id: 'e6', source: 'inference-engine', target: 'quantized-weights', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e7', source: 'quantized-weights', target: 'streamed-tokens', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e8', source: 'streamed-tokens', target: 'response', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e9', source: 'managed-api', target: 'response', sourceHandle: 'r', targetHandle: 'l' },
    ],
    legend: [
      { kind: 'input', label: 'Requests' },
      { kind: 'decision', label: 'Serving strategy' },
      { kind: 'process', label: 'Serving step' },
      { kind: 'store', label: 'Cache' },
      { kind: 'tool', label: 'Optimization' },
      { kind: 'output', label: 'Response' },
    ],
  },
  nodeDetails: {
    'incoming-requests': {
      title: 'Incoming Requests',
      description: 'Raw inference requests arriving at the serving layer.',
      tags: ['input'],
    },
    'self-host-decision': {
      title: 'Self-host or Managed?',
      description: 'The upstream decision that determines whether your team owns these serving-layer knobs directly, or hands them to a provider.',
      tags: ['decision'],
    },
    'batching-queue': {
      title: 'Batching Queue',
      description: 'Groups incoming requests so the hardware processes several together, dramatically improving throughput at some per-request latency cost.',
      tags: ['self-hosted'],
    },
    'managed-api': {
      title: 'Managed API',
      description: 'The provider handles batching, caching, and quantization internally in exchange for a per-token price.',
      tags: ['managed'],
    },
    'inference-engine': {
      title: 'Inference Engine',
      description: 'Runs the actual forward pass over a batch of requests.',
      tags: ['self-hosted'],
    },
    'kv-cache': {
      title: 'KV Cache',
      description: "Stores intermediate attention state from previous tokens so generation doesn't recompute the whole sequence from scratch, the same mechanism behind prompt caching at the API level.",
      tags: ['self-hosted', 'cache'],
    },
    'quantized-weights': {
      title: 'Quantized Weights',
      description: 'Running the model at lower numerical precision cuts memory and speeds up computation, at a small, usually acceptable, quality cost.',
      tags: ['self-hosted'],
    },
    'streamed-tokens': {
      title: 'Streamed Tokens',
      description: 'Tokens are sent to the client as they generate rather than all at once, a large perceived-latency win for interactive use cases.',
      tags: ['self-hosted'],
    },
    response: {
      title: 'Response',
      description: 'The final output delivered to the caller, whichever serving path produced it.',
      tags: ['output'],
    },
  },
}
