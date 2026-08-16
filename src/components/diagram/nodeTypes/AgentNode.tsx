import { Handle, Position, type NodeProps } from '@xyflow/react'
import { NODE_KIND_STYLE } from '../../../lib/theme'
import type { ConceptNode } from '../../../types/concept'

export default function AgentNode({ data }: NodeProps<ConceptNode>) {
  const style = NODE_KIND_STYLE.agent
  const active = Boolean(data.__active)
  const dimmed = Boolean(data.__dimmed)

  return (
    <div
      className={[
        'relative flex h-[130px] w-[130px] flex-col items-center justify-center rounded-full border-2 px-3 text-center transition-all duration-150',
        style.bg,
        style.border,
        style.text,
        active ? 'scale-[1.04] ring-2 ring-white shadow-lg' : '',
        dimmed ? 'opacity-30' : '',
      ].join(' ')}
    >
      <Handle type="target" position={Position.Top} id="t" className="!bg-white/40" />
      <Handle type="target" position={Position.Left} id="l" className="!bg-white/40" />
      <span className="text-[10px] uppercase tracking-wide opacity-60">Agent</span>
      <span className="text-sm font-semibold leading-tight">{data.label}</span>
      {data.sublabel && <span className="mt-1 text-[10px] opacity-70">{data.sublabel}</span>}
      <Handle type="source" position={Position.Bottom} id="b" className="!bg-white/40" />
      <Handle type="source" position={Position.Right} id="r" className="!bg-white/40" />
    </div>
  )
}
