import { NavLink } from 'react-router-dom'
import { groupedByCategory } from '../../data/concepts'

function navLinkClass({ isActive }: { isActive: boolean }) {
  return [
    'block rounded-md px-3 py-1.5 text-sm transition-colors',
    isActive ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white/90',
  ].join(' ')
}

export default function Sidebar() {
  return (
    <nav className="flex h-full flex-col gap-6 overflow-y-auto px-5 py-6">
      <NavLink to="/" className="mb-2 block">
        <span className="block text-sm font-semibold tracking-wide text-white">AI-Native SWE</span>
        <span className="block text-xs text-white/40">Concept Map</span>
      </NavLink>

      <div className="space-y-0.5">
        <NavLink to="/diagrams" className={navLinkClass}>
          All Diagrams
        </NavLink>
      </div>

      {groupedByCategory.map((group) => (
        <div key={group.category}>
          <h3 className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-white/35">
            {group.category}
          </h3>
          <ul className="space-y-0.5">
            {group.concepts.map((concept) => (
              <li key={concept.meta.slug}>
                <NavLink to={`/concepts/${concept.meta.slug}`} className={navLinkClass}>
                  {concept.meta.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
