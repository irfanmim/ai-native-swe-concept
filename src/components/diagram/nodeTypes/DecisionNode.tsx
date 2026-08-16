import { Handle, Position, type NodeProps } from '@xyflow/react'
import { NODE_KIND_STYLE } from '../../../lib/theme'
import type { ConceptNode } from '../../../types/concept'

export default function DecisionNode({ data }: NodeProps<ConceptNode>) {
  const style = NODE_KIND_STYLE.decision
  const active = Boolean(data.__active)
  const dimmed = Boolean(data.__dimmed)

  return (
    <div className="relative flex h-[140px] w-[140px] items-center justify-center">
      <Handle type="target" position={Position.Top} id="t" className="!bg-white/40" />
      <Handle type="target" position={Position.Left} id="l" className="!bg-white/40" />
      <div
        className={[
          'absolute inset-0 rotate-45 rounded-lg border-2 transition-all duration-150',
          style.bg,
          style.border,
          active ? 'ring-2 ring-white shadow-lg' : '',
          dimmed ? 'opacity-30' : '',
        ].join(' ')}
      />
      <div className={`relative z-10 px-6 text-center text-xs font-medium leading-snug ${style.text}`}>
        {data.label}
      </div>
      <Handle type="source" position={Position.Bottom} id="b" className="!bg-white/40" />
      <Handle type="source" position={Position.Right} id="r" className="!bg-white/40" />
    </div>
  )
}
