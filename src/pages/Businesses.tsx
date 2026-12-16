import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ListingCard from '../components/ListingCard'
import SampleBadge from '../components/SampleBadge'
import { getBusiness, getBusinesses, getDestination, getDestinations, getListingsForBusiness } from '../lib/data'
import { businessCategories } from '../lib/seed'
import { usePageMeta } from '../lib/meta'
import NotFound from './NotFound'

export function BusinessDirectory() {
  usePageMeta('Local businesses', 'Find local outfitters, resorts, guides and restaurants in Northern Minnesota.')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [dest, setDest] = useState('')
  const list = getBusinesses().filter((b) =>
    (!q || `${b.name} ${b.description} ${b.category}`.toLowerCase().includes(q.toLowerCase())) &&
    (!cat || b.category === cat) && (!dest || b.destinationSlugs.includes(dest)))

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-6xl leading-none">Local businesses</h1>
      <p className="mt-2 max-w-2xl text-deep/80">Every business is reviewed by ICEBOX before it appears here.</p>
      <div className="mt-6 grid gap-3 rounded-sm bg-white p-4 ring-1 ring-deep/10 sm:grid-cols-3">
        <div><label htmlFor="bq" className="label">Name or keyword</label><input id="bq" className="field" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div><label htmlFor="bc" className="label">Category</label>
          <select id="bc" className="field" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">All</option>{businessCategories.map((c) => <option key={c}>{c}</option>)}
          </select></div>
        <div><label htmlFor="bd" className="label">Area served</label>
          <select id="bd" className="field" value={dest} onChange={(e) => setDest(e.target.value)}>
            <option value="">All</option>{getDestinations().map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
          </select></div>
      </div>
      <p className="mt-4 text-sm text-deep/70" aria-live="polite">{list.length} businesses</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((b) => (
          <Link key={b.slug} to={`/businesses/${b.slug}`} className="rounded-sm bg-white p-5 ring-1 ring-deep/10 hover:shadow-md">
            <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold uppercase tracking-wide text-lake">{b.category}</span>{b.isSample && <SampleBadge />}</div>
            <h2 className="mt-1 font-display text-3xl leading-none">{b.name}</h2>
            <p className="text-sm text-deep/60">{b.city}</p>
            <p className="mt-2 text-sm text-deep/80">{b.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function BusinessProfile() {
  const { slug = '' } = useParams()
  const b = getBusiness(slug)
  usePageMeta(b?.name ?? 'Not found', b?.description)
  if (!b) return <NotFound />
  const items = getListingsForBusiness(b.slug)
  return (
    <div className="container-x py-10">
      <nav className="text-sm text-deep/60" aria-label="Breadcrumb"><Link to="/businesses">Local businesses</Link> / {b.name}</nav>
      <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-sm font-semibold uppercase tracking-wide text-lake">{b.category}</span>{b.isSample && <SampleBadge />}</div>
      <h1 className="font-display text-6xl leading-none">{b.name}</h1>
      <p className="text-deep/70">{b.city}, MN</p>
      <p className="mt-4 max-w-2xl text-deep/85">{b.description}</p>
      <p className="mt-2 text-sm text-deep/70">Serves: {b.destinationSlugs.map((s) => getDestination(s)?.name).join(', ')}</p>
      {items.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-4xl leading-none">Listings</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
        </section>
      )}
    </div>
  )
}
