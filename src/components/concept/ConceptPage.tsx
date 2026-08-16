import { Link, useParams } from 'react-router-dom'
import ConceptDescription from './ConceptDescription'
import ConceptDiagram from '../diagram/ConceptDiagram'
import NotFound from '../../pages/NotFound'
import ErrorBoundary from '../ErrorBoundary'
import ErrorFallback from '../ErrorFallback'
import { CATEGORY_STYLE } from '../../lib/theme'
import { concepts, conceptsBySlug } from '../../data/concepts'

export default function ConceptPage() {
  const { slug } = useParams<{ slug: string }>()
  const concept = slug ? conceptsBySlug[slug] : undefined

  if (!concept) {
    return <NotFound />
  }

  const index = concepts.findIndex((c) => c.meta.slug === concept.meta.slug)
  const prev = index > 0 ? concepts[index - 1] : null
  const next = index < concepts.length - 1 ? concepts[index + 1] : null

  return (
    <div className="mx-auto max-w-5xl">
      <span
        className={`inline-block rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide ${CATEGORY_STYLE[concept.meta.category]}`}
      >
        {concept.meta.category}
      </span>
      <h1 className="mt-3 text-2xl font-semibold text-white md:text-3xl">{concept.meta.title}</h1>
      <p className="mt-2 text-white/60">{concept.meta.shortDescription}</p>

      <div className="mt-8">
        <ConceptDescription markdown={concept.contentMarkdown} />
      </div>

      <div className="mt-10">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white/40">
          Interactive diagram
        </h2>
        <ErrorBoundary
          key={concept.meta.slug}
          fallback={(reset) => (
            <ErrorFallback
              onReset={reset}
              compact
              title="Diagram failed to render"
              message="This concept's interactive diagram hit an unexpected error. The description above is unaffected."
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
      </div>

      <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-6 text-sm">
        {prev ? (
          <Link to={`/concepts/${prev.meta.slug}`} className="text-white/60 hover:text-white">
            ← {prev.meta.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/concepts/${next.meta.slug}`} className="text-white/60 hover:text-white">
            {next.meta.title} →
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  )
}
