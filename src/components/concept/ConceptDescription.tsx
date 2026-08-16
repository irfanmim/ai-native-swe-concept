import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function ConceptDescription({ markdown }: { markdown: string }) {
  return (
    <div className="prose prose-invert prose-sm md:prose-base max-w-none prose-headings:font-semibold prose-a:text-sky-400 prose-strong:text-white">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
    </div>
  )
}
