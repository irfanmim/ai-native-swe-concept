import { Handle, Position, type NodeProps } from '@xyflow/react'
import { NODE_KIND_STYLE } from '../../../lib/theme'
import type { ConceptNode } from '../../../types/concept'

const SHIELD_CLIP = 'polygon(50% 0%, 100% 20%, 100% 62%, 50% 100%, 0% 62%, 0% 20%)'

export default function GateNode({ data }: NodeProps<ConceptNode>) {
  const style = NODE_KIND_STYLE[data.kind]
  const active = Boolean(data.__active)
  const dimmed = Boolean(data.__dimmed)

  return (
    <div className="relative flex h-[130px] w-[150px] items-center justify-center">
      <Handle type="target" position={Position.Top} id="t" className="!bg-white/40" />
      <Handle type="target" position={Position.Left} id="l" className="!bg-white/40" />
      <div
        className={[
          'absolute inset-0 border-2 transition-all duration-150',
          style.bg,
          style.border,
          active ? 'ring-2 ring-white shadow-lg' : '',
          dimmed ? 'opacity-30' : '',
        ].join(' ')}
        style={{ clipPath: SHIELD_CLIP }}
      />
      <div className={`relative z-10 px-5 text-center text-xs font-medium leading-snug ${style.text}`}>
        {data.label}
      </div>
      <Handle type="source" position={Position.Bottom} id="b" className="!bg-white/40" />
      <Handle type="source" position={Position.Right} id="r" className="!bg-white/40" />
    </div>
  )
}
