import { Link } from 'react-router-dom'

interface TopBarProps {
  onMenuClick: () => void
}

export default function TopBar({ onMenuClick }: TopBarProps) {
  return (
    <header className="flex items-center justify-between border-b border-white/10 px-4 py-3 md:hidden">
      <Link to="/" className="text-sm font-semibold text-white">
        AI-Native SWE
      </Link>
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-md border border-white/10 px-2.5 py-1.5 text-sm text-white/70"
        aria-label="Open navigation"
      >
        Menu
      </button>
    </header>
  )
}
