import type { NodeKind, ConceptCategory } from '../types/concept'

export interface NodeKindStyle {
  bg: string
  border: string
  text: string
  dot: string
  label: string
}

export const NODE_KIND_STYLE: Record<NodeKind, NodeKindStyle> = {
  input: {
    bg: 'bg-slate-800/80',
    border: 'border-slate-500',
    text: 'text-slate-100',
    dot: 'bg-slate-400',
    label: 'Input',
  },
  process: {
    bg: 'bg-blue-900/60',
    border: 'border-blue-500',
    text: 'text-blue-50',
    dot: 'bg-blue-400',
    label: 'Process',
  },
  tool: {
    bg: 'bg-purple-900/60',
    border: 'border-purple-500',
    text: 'text-purple-50',
    dot: 'bg-purple-400',
    label: 'Tool',
  },
  decision: {
    bg: 'bg-amber-900/60',
    border: 'border-amber-500',
    text: 'text-amber-50',
    dot: 'bg-amber-400',
    label: 'Decision',
  },
  guardrail: {
    bg: 'bg-red-900/60',
    border: 'border-red-500',
    text: 'text-red-50',
    dot: 'bg-red-400',
    label: 'Guardrail',
  },
  output: {
    bg: 'bg-emerald-900/60',
    border: 'border-emerald-500',
    text: 'text-emerald-50',
    dot: 'bg-emerald-400',
    label: 'Output',
  },
  agent: {
    bg: 'bg-indigo-900/60',
    border: 'border-indigo-500',
    text: 'text-indigo-50',
    dot: 'bg-indigo-400',
    label: 'Agent',
  },
  store: {
    bg: 'bg-teal-900/60',
    border: 'border-teal-500',
    text: 'text-teal-50',
    dot: 'bg-teal-400',
    label: 'Store',
  },
  annotation: {
    bg: 'bg-zinc-800/60',
    border: 'border-zinc-600',
    text: 'text-zinc-300',
    dot: 'bg-zinc-500',
    label: 'Note',
  },
}

export const CATEGORY_STYLE: Record<ConceptCategory, string> = {
  Foundations: 'text-sky-300 bg-sky-950/60 border-sky-800',
  'Knowledge & Memory': 'text-teal-300 bg-teal-950/60 border-teal-800',
  'Agents & Orchestration': 'text-indigo-300 bg-indigo-950/60 border-indigo-800',
  'AI Engineering': 'text-violet-300 bg-violet-950/60 border-violet-800',
  'Quality, Safety & Ops': 'text-rose-300 bg-rose-950/60 border-rose-800',
  'Systems & Leadership': 'text-amber-300 bg-amber-950/60 border-amber-800',
}
