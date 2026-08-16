import type { Concept } from '../../types/concept'

export const systemArchitecture: Concept = {
  meta: {
    slug: 'system-architecture',
    title: 'System Architecture for AI Products',
    shortDescription:
      'Designing AI systems that survive model swaps, vendor outages, and scale: the layering decisions that separate senior engineers from prompt tinkerers.',
    category: 'Systems & Leadership',
  },
  contentMarkdown: `
## What it is

Anyone can wire a single API call to a single model provider. Senior-level work is designing the
system *around* that call so it survives the things that will inevitably change: the model gets
deprecated, the provider has an outage, a cheaper or better model ships next quarter, or a
compliance requirement forces you to self-host. Good AI system architecture isolates those volatile
decisions behind stable layers, the same way a well-designed backend isolates its database behind a
repository layer instead of scattering SQL through the UI.

## Why it matters

The model landscape moves faster than almost any other dependency a typical engineering team relies
on: new models, pricing, and capabilities ship every few months. Teams that hardcode a specific
provider's request/response shape throughout their codebase pay for that coupling every time
something changes upstream. Teams that architect a clean **provider abstraction layer** absorb that
churn in one place, and can run two models side by side to compare, or fail over to a backup
provider during an outage, without touching business logic.

## How it works

A production AI system is typically layered:

1. **Client / UI**: where the request originates.
2. **API Gateway**: auth, rate limiting, request validation, before anything AI-specific happens.
3. **Orchestration Layer**: the application logic, assembling context, running an
   [agentic loop](/concepts/agentic-tool-use) or [pipeline](/concepts/orchestration), deciding which
   capability is needed.
4. **Provider Abstraction Layer**: a stable internal interface ("generate", "embed", "call tool")
   that hides the specific shape of any one vendor's API.
5. **Model Providers**: the actual backends behind that interface: one or more LLM providers,
   potentially different providers for different tiers (see
   [Cost, Latency & Model Selection](/concepts/cost-latency-tradeoffs)).

Cutting across all of this: [guardrails](/concepts/safety-guardrails) and
[observability](/concepts/evals-observability) attach at the orchestration layer, so every call,
regardless of which provider ultimately serves it, passes through the same safety and logging path.

## Practical techniques

- **Design the abstraction interface first**, before wiring up a specific provider: this forces you
  to separate "what my app needs" from "how provider X happens to expose it."
- **Contract-test the abstraction layer**, not just the app logic: a provider changing its response
  shape should fail a test in one place, not silently break every call site.
- **Keep a real fallback path**, not just a theoretical one: periodically exercise the failover
  path so you know it actually works before an outage forces you to find out.
- **Feature-flag provider routing** so you can shift traffic gradually when evaluating a new model,
  rather than a risky all-at-once cutover.

## Common pitfalls

- Business logic that directly depends on one provider's SDK types, making a future swap a
  full-codebase rewrite instead of a swap of one implementation.
- No fallback provider: a single vendor outage becomes a full outage of your product.
- Guardrails and observability bolted onto each provider integration separately instead of living
  once in the orchestration layer, causing drift between providers.
- Treating architecture as a one-time decision instead of revisiting it as the system's scale and
  the provider landscape change.
`.trim(),
  diagram: {
    nodes: [
      { id: 'client', type: 'stage', position: { x: 300, y: 0 }, data: { label: 'Client / UI', kind: 'input' } },
      { id: 'api-gateway', type: 'stage', position: { x: 300, y: 140 }, data: { label: 'API Gateway', kind: 'process' } },
      { id: 'orchestration-layer', type: 'stage', position: { x: 300, y: 280 }, data: { label: 'Orchestration Layer', kind: 'process' } },
      { id: 'guardrails', type: 'gate', position: { x: 620, y: 270 }, data: { label: 'Guardrails', kind: 'guardrail' } },
      { id: 'observability', type: 'stage', position: { x: -20, y: 280 }, data: { label: 'Observability', kind: 'store' } },
      { id: 'provider-abstraction', type: 'stage', position: { x: 300, y: 440 }, data: { label: 'Provider Abstraction Layer', kind: 'tool' } },
      { id: 'provider-a', type: 'stage', position: { x: 40, y: 600 }, data: { label: 'Provider A', sublabel: 'primary', kind: 'tool' } },
      { id: 'provider-b', type: 'stage', position: { x: 300, y: 600 }, data: { label: 'Provider B', sublabel: 'secondary tier', kind: 'tool' } },
      { id: 'provider-c', type: 'stage', position: { x: 560, y: 600 }, data: { label: 'Provider C', sublabel: 'fallback', kind: 'tool' } },
    ],
    edges: [
      { id: 'e1', source: 'client', target: 'api-gateway', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e2', source: 'api-gateway', target: 'orchestration-layer', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e3', source: 'orchestration-layer', target: 'guardrails', sourceHandle: 'r', targetHandle: 'l', markerStart: 'arrowclosed' },
      { id: 'e4', source: 'orchestration-layer', target: 'observability', sourceHandle: 'b', targetHandle: 't', markerStart: 'arrowclosed' },
      { id: 'e5', source: 'orchestration-layer', target: 'provider-abstraction', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e6', source: 'provider-abstraction', target: 'provider-a', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e7', source: 'provider-abstraction', target: 'provider-b', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e8', source: 'provider-abstraction', target: 'provider-c', sourceHandle: 'b', targetHandle: 't' },
    ],
    legend: [
      { kind: 'input', label: 'Entry point' },
      { kind: 'process', label: 'App layer' },
      { kind: 'guardrail', label: 'Cross-cutting safety' },
      { kind: 'store', label: 'Cross-cutting observability' },
      { kind: 'tool', label: 'Abstraction / provider' },
    ],
  },
  nodeDetails: {
    client: {
      title: 'Client / UI',
      description: 'Where the request originates: a web app, IDE plugin, or another service calling into your AI system.',
      tags: ['entry'],
    },
    'api-gateway': {
      title: 'API Gateway',
      description: 'Handles auth, rate limiting, and request validation before anything AI-specific runs.',
      tags: ['infra'],
    },
    'orchestration-layer': {
      title: 'Orchestration Layer',
      description: 'The application logic: assembling context, running an agent loop or pipeline, deciding what capability the request needs.',
      tags: ['core'],
    },
    guardrails: {
      title: 'Guardrails',
      description: 'Attaches once at the orchestration layer so every request is covered, regardless of which provider ultimately serves it.',
      tags: ['cross-cutting'],
    },
    observability: {
      title: 'Observability',
      description: 'Tracing and metrics captured once at the orchestration layer: consistent across every provider behind the abstraction.',
      tags: ['cross-cutting'],
    },
    'provider-abstraction': {
      title: 'Provider Abstraction Layer',
      description: 'A stable internal interface that hides the specific shape of any one vendor’s API: this is what makes provider swaps a local change instead of a rewrite.',
      tags: ['abstraction'],
    },
    'provider-a': {
      title: 'Provider A (Primary)',
      description: 'The default backend for most requests.',
      tags: ['provider'],
    },
    'provider-b': {
      title: 'Provider B (Secondary Tier)',
      description: 'A different model tier, e.g. a cheaper/faster model for high-volume, low-complexity requests.',
      tags: ['provider'],
    },
    'provider-c': {
      title: 'Provider C (Fallback)',
      description: 'A backup provider the abstraction layer can route to during an outage or degradation of the primary.',
      tags: ['provider'],
    },
  },
}
