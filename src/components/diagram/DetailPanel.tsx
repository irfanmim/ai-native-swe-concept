import type { DiagramNodeDetail } from '../../types/concept'

interface DetailPanelProps {
  detail: DiagramNodeDetail | null
  onClose: () => void
}

export default function DetailPanel({ detail, onClose }: DetailPanelProps) {
  if (!detail) return null

  return (
    <div
      className="absolute inset-x-0 bottom-0 z-20 max-h-[60%] overflow-y-auto border-t border-white/10 bg-slate-900/95 p-4 shadow-2xl backdrop-blur md:inset-y-0 md:left-auto md:right-0 md:w-80 md:max-h-none md:border-l md:border-t-0"
      role="dialog"
      aria-label={detail.title}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-white">{detail.title}</h3>
        <button
          type="button"
          onClick={onClose}
          className="px-1 text-sm leading-none text-white/50 hover:text-white"
          aria-label="Close detail panel"
        >
          ✕
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-white/70">{detail.description}</p>
      {detail.tags && detail.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {detail.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-white/60"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
