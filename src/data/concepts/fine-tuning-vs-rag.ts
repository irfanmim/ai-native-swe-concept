import type { Concept } from '../../types/concept'

export const fineTuningVsRag: Concept = {
  meta: {
    slug: 'fine-tuning-vs-rag',
    title: 'Fine-tuning vs. Prompting vs. RAG',
    shortDescription:
      'A decision framework for choosing the right technique (prompting, retrieval, or fine-tuning) for a given knowledge or behavior problem.',
    category: 'Knowledge & Memory',
  },
  contentMarkdown: `
## What it is

Three different techniques get reached for whenever a model "doesn't do the right thing," and
they solve different problems:

- **Prompting**: changes what you *ask for*. Cheapest, fastest to iterate, no training required.
- **[RAG](/concepts/rag)**: changes what the model *knows* by retrieving relevant data at query
  time. Solves knowledge gaps, not behavior gaps.
- **Fine-tuning**: changes how the model *behaves* by further training it on examples. Solves
  systematic style, format, or reasoning-pattern problems that prompting can't fully fix.

Picking the wrong one is a common source of wasted engineering effort: fine-tuning a model to
"know" about a fast-changing internal wiki, when RAG would have solved it in an afternoon, is a
classic mistake in both directions.

## Why it matters

Each technique has a very different cost and iteration speed:

- Prompting: iterate in seconds, essentially free.
- RAG: requires building and maintaining an ingestion pipeline, but no model training.
- Fine-tuning: requires curated training data, compute, evaluation infrastructure, and redeployment
  every time you want to change behavior.

Reaching for the expensive option too early is a common trap: most "the model doesn't know X"
problems are RAG problems, and most "the model doesn't behave like Y" problems can be substantially
improved with better prompting before fine-tuning is justified.

## How to decide

The core question is: **is this a knowledge problem or a behavior problem?**

- **Knowledge problem** ("the model doesn't know this fact"): ask next whether the data is
  fresh/private. If yes, use RAG. If the knowledge is stable and general, better prompting or
  even just picking a more capable base model may be enough.
- **Behavior problem** ("the model doesn't respond the way I want"): ask whether it's a style,
  format, or latency issue. If prompting alone can't consistently fix it after real iteration, and
  the same output shape is needed at high volume, fine-tuning becomes worth the investment. If both
  fresh knowledge *and* a specific behavior are required, a hybrid of RAG + fine-tuning (or RAG +
  strong prompting) is often the answer.

## Common pitfalls

- Fine-tuning to "teach" the model facts that change frequently: the model goes stale again as soon
  as training ends.
- Trying to fix a formatting/behavior problem with RAG: retrieval can't change *how* a model writes,
  only *what* it has to write about.
- Skipping prompting iteration entirely and jumping straight to fine-tuning before exhausting the
  cheaper option.
`.trim(),
  diagram: {
    nodes: [
      { id: 'start', type: 'decision', position: { x: 420, y: 0 }, data: { label: 'Knowledge or behavior problem?', kind: 'decision' } },
      { id: 'branch-knowledge', type: 'decision', position: { x: 140, y: 220 }, data: { label: 'Needs fresh/private data?', kind: 'decision' } },
      { id: 'branch-behavior', type: 'decision', position: { x: 700, y: 220 }, data: { label: 'Needs style/format change?', kind: 'decision' } },

      { id: 'leaf-prompting', type: 'stage', position: { x: 0, y: 460 }, data: { label: 'Prompting', kind: 'output' } },
      { id: 'leaf-rag', type: 'stage', position: { x: 280, y: 460 }, data: { label: 'RAG', kind: 'output' } },
      { id: 'leaf-hybrid', type: 'stage', position: { x: 560, y: 460 }, data: { label: 'Hybrid', sublabel: 'RAG + fine-tuning', kind: 'output' } },
      { id: 'leaf-finetune', type: 'stage', position: { x: 840, y: 460 }, data: { label: 'Fine-tuning', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'start', target: 'branch-knowledge', sourceHandle: 'b', targetHandle: 't', label: 'knowledge' },
      { id: 'e2', source: 'start', target: 'branch-behavior', sourceHandle: 'r', targetHandle: 't', label: 'behavior' },

      { id: 'e3', source: 'branch-knowledge', target: 'leaf-rag', sourceHandle: 'r', targetHandle: 't', label: 'yes' },
      { id: 'e4', source: 'branch-knowledge', target: 'leaf-prompting', sourceHandle: 'b', targetHandle: 't', label: 'no' },

      { id: 'e5', source: 'branch-behavior', target: 'leaf-finetune', sourceHandle: 'r', targetHandle: 't', label: 'yes' },
      { id: 'e6', source: 'branch-behavior', target: 'leaf-hybrid', sourceHandle: 'b', targetHandle: 't', label: 'both matter' },
    ],
    legend: [
      { kind: 'decision', label: 'Decision point' },
      { kind: 'output', label: 'Recommendation' },
    ],
  },
  nodeDetails: {
    start: {
      title: 'Knowledge or Behavior Problem?',
      description: 'The first fork: is the model missing information, or failing to act/respond the way you need?',
      tags: ['root'],
    },
    'branch-knowledge': {
      title: 'Needs Fresh / Private Data?',
      description: 'If the missing knowledge changes often or is private to your org, retrieval beats baking it into weights.',
      tags: ['knowledge'],
    },
    'branch-behavior': {
      title: 'Needs Style / Format Change?',
      description: 'If prompting alone cannot reliably produce the desired style, format, or reasoning pattern at scale, fine-tuning becomes worth considering.',
      tags: ['behavior'],
    },
    'leaf-prompting': {
      title: 'Prompting',
      description: 'Cheapest and fastest option: iterate on instructions and examples before reaching for anything heavier.',
      tags: ['recommendation'],
    },
    'leaf-rag': {
      title: 'RAG',
      description: 'Best fit when the model needs access to fresh or private facts it was never trained on.',
      tags: ['recommendation'],
    },
    'leaf-hybrid': {
      title: 'Hybrid',
      description: 'Combine RAG for fresh knowledge with fine-tuning (or strong prompting) for consistent behavior when you need both.',
      tags: ['recommendation'],
    },
    'leaf-finetune': {
      title: 'Fine-tuning',
      description: 'Worth the investment when a systematic behavior change is needed at volume and prompting has been genuinely exhausted.',
      tags: ['recommendation'],
    },
  },
}
