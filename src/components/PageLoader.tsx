export default function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-white/60"
        role="status"
        aria-label="Loading"
      />
    </div>
  )
}
