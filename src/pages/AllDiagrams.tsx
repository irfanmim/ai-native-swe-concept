import { Link } from 'react-router-dom'
import ConceptDiagram from '../components/diagram/ConceptDiagram'
import ErrorBoundary from '../components/ErrorBoundary'
import ErrorFallback from '../components/ErrorFallback'
import { CATEGORY_STYLE } from '../lib/theme'
import { concepts } from '../data/concepts'

export default function AllDiagrams() {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold text-white md:text-4xl">All Diagrams</h1>
        <p className="mt-3 text-white/60">
          Every concept&apos;s interactive diagram in one place, without the write-ups. Click a node
          on any diagram for details, or follow a title through to the full concept page.
        </p>
      </div>

      <nav aria-label="Jump to diagram" className="mt-6 flex flex-wrap gap-1.5">
        {concepts.map((concept) => (
          <a
            key={concept.meta.slug}
            href={`#${concept.meta.slug}`}
            className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-white/60 transition-colors hover:border-white/30 hover:text-white"
          >
            {concept.meta.title}
          </a>
        ))}
      </nav>

      <div className="mt-10 flex flex-col gap-16">
        {concepts.map((concept) => (
          <section key={concept.meta.slug} id={concept.meta.slug} className="scroll-mt-20">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <Link
                to={`/concepts/${concept.meta.slug}`}
                className="group inline-flex items-baseline gap-2"
              >
                <h2 className="text-lg font-semibold text-white group-hover:text-sky-300">
                  {concept.meta.title}
                </h2>
                <span className="text-xs text-white/40 group-hover:text-sky-400">
                  full write-up →
                </span>
              </Link>
              <span
                className={`inline-block rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide ${CATEGORY_STYLE[concept.meta.category]}`}
              >
                {concept.meta.category}
              </span>
            </div>

            <ErrorBoundary
              fallback={(reset) => (
                <ErrorFallback
                  onReset={reset}
                  compact
                  title="Diagram failed to render"
                  message="This concept's interactive diagram hit an unexpected error. Other diagrams on this page are unaffected."
                />
              )}
            >
              <ConceptDiagram
                nodes={concept.diagram.nodes}
                edges={concept.diagram.edges}
                nodeDetails={concept.nodeDetails}
                legend={concept.diagram.legend}
              />
            </ErrorBoundary>
          </section>
        ))}
      </div>
    </div>
  )
}
