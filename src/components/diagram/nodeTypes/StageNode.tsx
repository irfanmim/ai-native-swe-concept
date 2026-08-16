import { Handle, Position, type NodeProps } from '@xyflow/react'
import { NODE_KIND_STYLE } from '../../../lib/theme'
import type { ConceptNode } from '../../../types/concept'

export default function StageNode({ data }: NodeProps<ConceptNode>) {
  const style = NODE_KIND_STYLE[data.kind]
  const active = Boolean(data.__active)
  const dimmed = Boolean(data.__dimmed)

  return (
    <div
      className={[
        'min-w-[140px] max-w-[220px] rounded-lg border px-3 py-2 shadow-sm transition-all duration-150',
        style.bg,
        style.border,
        style.text,
        active ? 'scale-[1.04] ring-2 ring-white shadow-lg' : '',
        dimmed ? 'opacity-30' : '',
      ].join(' ')}
    >
      <Handle type="target" position={Position.Top} id="t" className="!bg-white/40" />
      <Handle type="target" position={Position.Left} id="l" className="!bg-white/40" />
      <div className="flex items-center gap-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
        <span className="text-[10px] uppercase tracking-wide opacity-60">{style.label}</span>
      </div>
      <div className="text-sm font-medium leading-snug">{data.label}</div>
      {data.sublabel && <div className="mt-0.5 text-xs opacity-70">{data.sublabel}</div>}
      <Handle type="source" position={Position.Bottom} id="b" className="!bg-white/40" />
      <Handle type="source" position={Position.Right} id="r" className="!bg-white/40" />
    </div>
  )
}
