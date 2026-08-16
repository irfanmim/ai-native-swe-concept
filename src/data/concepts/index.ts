import type { Concept, ConceptCategory } from '../../types/concept'
import { promptingContext } from './prompting-context'
import { structuredOutputs } from './structured-outputs'
import { promptCaching } from './prompt-caching'
import { rag } from './rag'
import { memory } from './memory'
import { fineTuningVsRag } from './fine-tuning-vs-rag'
import { agenticToolUse } from './agentic-tool-use'
import { orchestration } from './orchestration'
import { multiAgent } from './multi-agent'
import { pairProgramming } from './pair-programming'
import { embeddingsVectorSearch } from './embeddings-vector-search'
import { modelServing } from './model-serving'
import { dataCuration } from './data-curation'
import { evalMethodology } from './eval-methodology'
import { evalsObservability } from './evals-observability'
import { safetyGuardrails } from './safety-guardrails'
import { aiSecurity } from './ai-security'
import { costLatencyTradeoffs } from './cost-latency-tradeoffs'
import { systemArchitecture } from './system-architecture'
import { technicalLeadership } from './technical-leadership'

export const concepts: Concept[] = [
  promptingContext,
  structuredOutputs,
  promptCaching,
  rag,
  memory,
  fineTuningVsRag,
  agenticToolUse,
  orchestration,
  multiAgent,
  pairProgramming,
  embeddingsVectorSearch,
  modelServing,
  dataCuration,
  evalMethodology,
  evalsObservability,
  safetyGuardrails,
  aiSecurity,
  costLatencyTradeoffs,
  systemArchitecture,
  technicalLeadership,
]

export const conceptsBySlug: Record<string, Concept> = Object.fromEntries(
  concepts.map((c) => [c.meta.slug, c]),
)

export const categoryOrder: ConceptCategory[] = [
  'Foundations',
  'Knowledge & Memory',
  'Agents & Orchestration',
  'AI Engineering',
  'Quality, Safety & Ops',
  'Systems & Leadership',
]

export const groupedByCategory = categoryOrder
  .map((category) => ({
    category,
    concepts: concepts.filter((c) => c.meta.category === category),
  }))
  .filter((group) => group.concepts.length > 0)
