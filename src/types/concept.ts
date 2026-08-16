import type { Node, Edge } from '@xyflow/react'

export type NodeKind =
  | 'input'
  | 'process'
  | 'tool'
  | 'decision'
  | 'guardrail'
  | 'output'
  | 'agent'
  | 'store'
  | 'annotation'

export interface ConceptNodeData extends Record<string, unknown> {
  label: string
  kind: NodeKind
  sublabel?: string
  /** Injected at render time by ConceptDiagram; not authored in concept data. */
  __active?: boolean
  __dimmed?: boolean
}

export type ConceptNode = Node<ConceptNodeData>
export type ConceptEdge = Edge

export type ConceptCategory =
  | 'Foundations'
  | 'Knowledge & Memory'
  | 'Agents & Orchestration'
  | 'AI Engineering'
  | 'Quality, Safety & Ops'
  | 'Systems & Leadership'

export interface ConceptMeta {
  slug: string
  title: string
  shortDescription: string
  category: ConceptCategory
}

export interface DiagramNodeDetail {
  title: string
  description: string
  tags?: string[]
}

export interface LegendEntry {
  kind: NodeKind
  label: string
}

export interface ConceptDiagramDef {
  nodes: ConceptNode[]
  edges: ConceptEdge[]
  legend: LegendEntry[]
}

export interface Concept {
  meta: ConceptMeta
  contentMarkdown: string
  diagram: ConceptDiagramDef
  nodeDetails: Record<string, DiagramNodeDetail>
}
