import { NODE_KIND_STYLE } from '../../lib/theme'
import type { LegendEntry } from '../../types/concept'

export default function Legend({ entries }: { entries: LegendEntry[] }) {
  if (!entries.length) return null

  return (
    <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/60">
      {entries.map((entry) => {
        const style = NODE_KIND_STYLE[entry.kind]
        return (
          <div key={entry.kind} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${style.dot}`} />
            <span>{entry.label}</span>
          </div>
        )
      })}
    </div>
  )
}
