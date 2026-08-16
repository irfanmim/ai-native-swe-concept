import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl text-center">
      <h1 className="text-2xl font-semibold text-white">Page not found</h1>
      <p className="mt-2 text-white/60">That concept doesn&apos;t exist (yet).</p>
      <Link to="/" className="mt-6 inline-block text-sm text-sky-400 hover:text-sky-300">
        ← Back to all concepts
      </Link>
    </div>
  )
}
