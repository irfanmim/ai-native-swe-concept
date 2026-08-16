import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DiagramThumbnail from '../components/diagram/DiagramThumbnail'
import { CATEGORY_STYLE } from '../lib/theme'
import { concepts, categoryOrder } from '../data/concepts'
import type { ConceptCategory } from '../types/concept'

type CategoryFilter = ConceptCategory | 'All'

export default function DiagramGallery() {
  const [selected, setSelected] = useState<CategoryFilter>('All')

  const filtered = useMemo(
    () => (selected === 'All' ? concepts : concepts.filter((c) => c.meta.category === selected)),
    [selected],
  )

  return (
    <div className="mx-auto max-w-6xl">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold text-white md:text-4xl">AI-Native SWE Concepts</h1>
        <p className="mt-3 text-white/60">
          A field guide to the concepts needed to build software with AI natively: from prompting
          and RAG to agentic systems, AI engineering, and the leadership concerns that matter at
          senior level. Every card below is a live thumbnail of that concept&apos;s interactive
          diagram; click through for the full write-up.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(['All', ...categoryOrder] as CategoryFilter[]).map((category) => {
          const isActive = selected === category
          const activeStyle = category === 'All' ? 'text-white bg-white/15 border-white/30' : CATEGORY_STYLE[category]
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelected(category)}
              aria-pressed={isActive}
              className={[
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                isActive
                  ? activeStyle
                  : 'border-white/10 text-white/40 hover:border-white/25 hover:text-white/70',
              ].join(' ')}
            >
              {category}
            </button>
          )
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((concept) => (
          <Link
            key={concept.meta.slug}
            to={`/concepts/${concept.meta.slug}`}
            className="group block overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition-colors hover:border-white/25 hover:bg-white/[0.06]"
          >
            <DiagramThumbnail nodes={concept.diagram.nodes} edges={concept.diagram.edges} />

            <div className="border-t border-white/10 p-4">
              <span
                className={`inline-block rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide ${CATEGORY_STYLE[concept.meta.category]}`}
              >
                {concept.meta.category}
              </span>
              <h3 className="mt-2 text-sm font-semibold text-white group-hover:text-sky-300">
                {concept.meta.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs text-white/50">
                {concept.meta.shortDescription}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
