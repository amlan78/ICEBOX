import { Link, useParams } from 'react-router-dom'
import SampleBadge from '../components/SampleBadge'
import { formatPrice } from '../lib/format'
import MapView from '../components/MapView'
import Photo from '../components/Photo'
import { getBusiness, getCategory, getDestination, getListing } from '../lib/data'
import { usePageMeta } from '../lib/meta'
import NotFound from './NotFound'

export default function ListingDetail() {
  const { slug = '' } = useParams()
  const l = getListing(slug)
  usePageMeta(l?.title ?? 'Not found', l?.summary)
  if (!l) return <NotFound />
  const cat = getCategory(l.categorySlug)
  const dest = getDestination(l.destinationSlug)
  const biz = l.businessSlug ? getBusiness(l.businessSlug) : undefined

  return (
    <article className="container-x py-10">
      <nav className="text-sm text-deep/60" aria-label="Breadcrumb">
        <Link to="/search">Search</Link> / <Link to={`/search?category=${l.categorySlug}`}>{cat?.name}</Link> / {l.title}
      </nav>
      <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <Photo k={l.image} className="h-72 rounded-sm w-full" alt={l.title} />
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold uppercase tracking-wide text-lake">{cat?.name}</span>
            {l.isSample && <SampleBadge />}
          </div>
          <h1 className="mt-1 font-display text-6xl leading-none">{l.title}</h1>
          <p className="mt-1 text-deep/70">
            {dest && <Link className="hover:underline" to={`/destinations/${dest.slug}`}>{dest.name}</Link>}
            {biz && <> · by <Link className="text-lake hover:underline" to={`/businesses/${biz.slug}`}>{biz.name}</Link></>}
          </p>
          <p className="mt-6 leading-relaxed text-deep/85">{l.description}</p>

          <dl className="mt-8 grid gap-x-6 gap-y-3 rounded-sm bg-white p-6 ring-1 ring-deep/10 sm:grid-cols-2">
            {Object.entries(l.details).map(([k, v]) => (
              <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-deep/60">{k}</dt><dd className="text-sm">{v}</dd></div>
            ))}
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-deep/60">Seasons</dt><dd className="text-sm capitalize">{l.seasons.join(', ') || 'Year-round'}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-deep/60">Setting</dt><dd className="text-sm capitalize">{l.setting}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-deep/60">Family-friendly</dt><dd className="text-sm">{l.familyFriendly ? 'Yes' : 'No'}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-deep/60">Pets</dt><dd className="text-sm">{l.petFriendly ? 'Welcome' : 'Not allowed'}</dd></div>
          </dl>
          <section className="mt-8">
            <h2 className="font-display text-4xl leading-none">Reviews</h2>
            <p className="mt-2 text-sm text-deep/70">Verified customer reviews arrive with booking in Phase 3.</p>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-sm bg-white p-6 ring-1 ring-deep/10">
            <p className="text-2xl font-bold">{formatPrice(l)}</p>
            {l.rating != null && <p className="mt-1 text-sm">★ {l.rating.toFixed(1)} <span className="text-deep/60">({l.ratingCount} reviews)</span></p>}
            {l.offer && <p className="mt-3 rounded-lg bg-ember/10 px-3 py-2 text-sm font-medium text-ember">{l.offer}</p>}
            {l.bookingUrl ? (
              <a href={l.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 w-full">Check availability ↗</a>
            ) : biz ? (
              <Link to={`/businesses/${biz.slug}`} className="btn-primary mt-5 w-full">Contact the business</Link>
            ) : null}
            <p className="mt-3 text-xs text-deep/60">Availability and booking are handled by the business. ICEBOX does not show unconfirmed availability as booked.</p>
          </div>
          <MapView listings={[l]} />
        </aside>
      </div>
    </article>
  )
}
