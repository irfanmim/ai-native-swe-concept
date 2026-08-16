import { Background, BackgroundVariant, ReactFlow, ReactFlowProvider } from '@xyflow/react'
import ErrorBoundary from '../ErrorBoundary'
import { nodeTypes } from './nodeTypes'
import type { ConceptEdge, ConceptNode } from '../../types/concept'

interface DiagramThumbnailProps {
  nodes: ConceptNode[]
  edges: ConceptEdge[]
}

function ThumbnailFallback() {
  return (
    <div className="flex h-40 items-center justify-center text-xs text-white/30">
      preview unavailable
    </div>
  )
}

export default function DiagramThumbnail({ nodes, edges }: DiagramThumbnailProps) {
  return (
    <div className="pointer-events-none h-40 w-full overflow-hidden bg-slate-950/60">
      <ErrorBoundary fallback={() => <ThumbnailFallback />}>
        <ReactFlowProvider>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.15, minZoom: 0.02, maxZoom: 1 }}
            minZoom={0.02}
            maxZoom={1}
            panOnDrag={false}
            panOnScroll={false}
            zoomOnScroll={false}
            zoomOnPinch={false}
            zoomOnDoubleClick={false}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
          >
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#334155" />
          </ReactFlow>
        </ReactFlowProvider>
      </ErrorBoundary>
    </div>
  )
}
