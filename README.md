# AI-Native SWE Concepts

A field guide to the concepts needed to work effectively as an AI-native software engineer: from
prompting fundamentals through agentic systems to the systems-design and leadership concerns that
matter at senior level. Every concept has a full written explanation and a hand-built, interactive
[React Flow](https://reactflow.dev) diagram you can click through.

## What's inside

20 concepts across 6 categories:

- **Foundations**: Prompting & Context Engineering, Structured Outputs & Function Calling, Prompt
  Caching
- **Knowledge & Memory**: Retrieval-Augmented Generation (RAG), Memory, Fine-tuning vs. Prompting
  vs. RAG
- **Agents & Orchestration**: Agentic Workflows & Tool Use, Orchestration & Multi-Step Pipelines,
  Multi-Agent Systems, AI Pair Programming
- **AI Engineering**: Embeddings & Vector Search Internals, Model Serving & Inference Optimization,
  Data Curation for RAG & Eval Sets, Evaluation Methodology & Benchmark Design
- **Quality, Safety & Ops**: Evals & Observability, Safety & Guardrails, AI Security & Threat
  Modeling, Cost/Latency/Model Selection
- **Systems & Leadership**: System Architecture for AI Products, Technical Leadership & Team
  Enablement

The **AI Engineering** category is aimed at the AI Engineer persona specifically, building the
retrieval, serving, and data infrastructure AI products run on, as distinct from the rest of the
site's focus on using AI effectively as a software engineer.

Three ways to browse it:

| Route | What it shows |
| --- | --- |
| `/` | Home: a thumbnail grid, one live preview of each concept's diagram, click through to the full page |
| `/concepts/:slug` | A single concept's full write-up + interactive diagram |
| `/diagrams` | Every concept's full interactive diagram, stacked, no write-ups |

Each diagram supports pan/zoom/drag, and clicking a node highlights its neighbors and opens a detail
panel explaining that step.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed `http://localhost:5173` URL.

## Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Type-check (`tsc -b`) and produce a production build in `dist/` |
| `npm run typecheck` | Type-check only, no build output |
| `npm run lint` | Run `oxlint` |
| `npm run preview` | Serve the production build locally |

CI (`.github/workflows/ci.yml`) runs `lint` → `typecheck` → `build` on every push/PR to `main`.

## Tech stack

Vite + React 19 + TypeScript + React Router + Tailwind CSS v4 + `@xyflow/react` (React Flow) for
diagrams + `react-markdown`/`remark-gfm` for concept write-ups.

## Project structure

```
src/
  data/concepts/          one file per concept: metadata, markdown write-up, diagram nodes/edges,
                           node detail-panel content; index.ts aggregates them all
  types/concept.ts        the Concept / ConceptDiagramDef / NodeKind types every concept file follows
  lib/theme.ts             color system: NODE_KIND_STYLE (diagram nodes) + CATEGORY_STYLE (badges)
  components/
    diagram/               ConceptDiagram (full interactive canvas), DiagramThumbnail (static
                           preview), DetailPanel, Legend, nodeTypes/ (Stage/Decision/Agent/Gate)
    concept/               ConceptPage, ConceptDescription (markdown renderer)
    layout/                AppShell, Sidebar, TopBar
    ErrorBoundary.tsx      class-based boundary used around routes and individual diagrams
  pages/                   DiagramGallery (home), AllDiagrams, NotFound
  App.tsx                  routes, lazy-loaded per page
```

Routes are code-split (`React.lazy`) and each wrapped in an `ErrorBoundary`, so a broken diagram or
page can't blank the rest of the app.

## Adding a new concept

1. Create `src/data/concepts/<slug>.ts` exporting a `Concept` (see `src/types/concept.ts`):
   `meta` (slug/title/category/short description), `contentMarkdown` (the write-up), `diagram`
   (`nodes`/`edges`/`legend` for React Flow), and `nodeDetails` (what the detail panel shows per
   node id).
2. Register it in `src/data/concepts/index.ts`: import it and add it to the `concepts` array in the
   position you want it to appear (controls sidebar order and prev/next navigation).
3. If it needs a new category, add it to `ConceptCategory` in `src/types/concept.ts`,
   `CATEGORY_STYLE` in `src/lib/theme.ts`, and `categoryOrder` in `src/data/concepts/index.ts`.

Every node needs a unique `id`; edges reference nodes by `source`/`target`; `nodeDetails` keys should
match node ids you want clickable (nodes without an entry just highlight on click, no panel opens).
Node `kind` (`input`/`process`/`tool`/`decision`/`guardrail`/`output`/`agent`/`store`/`annotation`)
drives both color and legend; pick the shape (`stage`/`decision`/`agent`/`gate`) via the node's
`type` field.
