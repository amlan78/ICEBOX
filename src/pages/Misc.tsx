import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/meta'

export function ComingSoon({ title, text, phase }: { title: string; text: string; phase: string }) {
  usePageMeta(title, text)
  return (
    <div className="container-x max-w-2xl py-20 text-center">
      <span className="text-xs font-semibold uppercase tracking-widest text-ember">{phase}</span>
      <h1 className="mt-2 font-display text-6xl leading-none">{title}</h1>
      <p className="mt-3 text-deep/80">{text}</p>
      <div className="mt-6 flex justify-center gap-3"><Link to="/adventures" className="btn-primary">Browse adventures</Link><Link to="/destinations" className="btn-outline">Destinations</Link></div>
    </div>
  )
}

export function Legal({ title }: { title: string }) {
  usePageMeta(title)
  return (
    <div className="container-x max-w-2xl py-16">
      <h1 className="font-display text-6xl leading-none">{title}</h1>
      <p className="mt-4 text-deep/80">Placeholder. The final {title.toLowerCase()} must be written and reviewed before launch.</p>
    </div>
  )
}
