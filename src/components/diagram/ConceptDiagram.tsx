import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  type NodeMouseHandler,
} from '@xyflow/react'
import { nodeTypes } from './nodeTypes'
import Legend from './Legend'
import DetailPanel from './DetailPanel'
import type { ConceptEdge, ConceptNode, DiagramNodeDetail, LegendEntry } from '../../types/concept'

interface ConceptDiagramProps {
  nodes: ConceptNode[]
  edges: ConceptEdge[]
  nodeDetails: Record<string, DiagramNodeDetail>
  legend: LegendEntry[]
}

export default function ConceptDiagram({ nodes, edges, nodeDetails, legend }: ConceptDiagramProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    setSelectedId(null)
  }, [nodes])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSelectedId(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const neighborIds = useMemo(() => {
    if (!selectedId) return null
    const set = new Set<string>([selectedId])
    edges.forEach((edge) => {
      if (edge.source === selectedId) set.add(edge.target)
      if (edge.target === selectedId) set.add(edge.source)
    })
    return set
  }, [selectedId, edges])

  const renderNodes = useMemo(
    () =>
      nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          __active: selectedId === node.id,
          __dimmed: neighborIds ? !neighborIds.has(node.id) : false,
        },
      })),
    [nodes, selectedId, neighborIds],
  )

  const renderEdges = useMemo(
    () =>
      edges.map((edge) => {
        const related = Boolean(neighborIds && (edge.source === selectedId || edge.target === selectedId))
        return {
          ...edge,
          animated: neighborIds ? related : (edge.animated ?? false),
          style: {
            ...(edge.style ?? {}),
            opacity: neighborIds ? (related ? 1 : 0.2) : 0.85,
            strokeWidth: related ? 2.5 : 1.5,
          },
        }
      }),
    [edges, neighborIds, selectedId],
  )

  const onNodeClick: NodeMouseHandler = useCallback((_event, node) => {
    setSelectedId((current) => (current === node.id ? null : node.id))
  }, [])

  const onPaneClick = useCallback(() => setSelectedId(null), [])

  const activeDetail = selectedId ? (nodeDetails[selectedId] ?? null) : null

  return (
    <div className="relative">
      <Legend entries={legend} />
      <div className="relative h-[520px] w-full overflow-hidden rounded-xl border border-white/10 bg-slate-950/60 md:h-[640px]">
        <ReactFlowProvider>
          <ReactFlow
            nodes={renderNodes}
            edges={renderEdges}
            nodeTypes={nodeTypes}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            fitView
            fitViewOptions={{ padding: 0.25 }}
            minZoom={0.4}
            maxZoom={1.5}
            nodesDraggable
            elementsSelectable
          >
            <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="#334155" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </ReactFlowProvider>
        <DetailPanel detail={activeDetail} onClose={() => setSelectedId(null)} />
      </div>
      <p className="mt-2 text-xs text-white/40">
        Drag to pan, scroll to zoom, click a node to see details. Click empty space or press Esc to
        close.
      </p>
    </div>
  )
}
