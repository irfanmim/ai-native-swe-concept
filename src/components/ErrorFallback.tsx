interface ErrorFallbackProps {
  onReset: () => void
  title?: string
  message?: string
  /** Compact variant for embedding inside a page section (e.g. the diagram) rather than a full page. */
  compact?: boolean
}

export default function ErrorFallback({
  onReset,
  title = 'Something went wrong',
  message = "This section hit an unexpected error. It's isolated to this part of the page; the rest of the site is unaffected.",
  compact = false,
}: ErrorFallbackProps) {
  return (
    <div
      role="alert"
      className={
        compact
          ? 'flex h-[520px] flex-col items-center justify-center gap-3 rounded-xl border border-red-500/20 bg-red-950/10 p-6 text-center md:h-[640px]'
          : 'mx-auto flex max-w-xl flex-col items-center gap-3 rounded-xl border border-red-500/20 bg-red-950/10 p-8 text-center'
      }
    >
      <h2 className="text-base font-semibold text-white">{title}</h2>
      <p className="text-sm text-white/60">{message}</p>
      <button
        type="button"
        onClick={onReset}
        className="mt-2 rounded-md border border-white/15 px-3 py-1.5 text-sm text-white/80 hover:bg-white/10"
      >
        Try again
      </button>
    </div>
  )
}
