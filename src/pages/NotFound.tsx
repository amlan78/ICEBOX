import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/meta'

export default function NotFound() {
  usePageMeta('Page not found')
  return (
    <div className="container-x py-24 text-center">
      <h1 className="font-display text-6xl leading-none">Lost in the woods?</h1>
      <p className="mt-2 text-deep/70">We couldn't find that page.</p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  )
}
