import { Link, useParams } from 'react-router-dom'
import ListingCard from '../components/ListingCard'
import MapView from '../components/MapView'
import Photo from '../components/Photo'
import { getBusinesses, getDestination, getDestinations, getListingsForDestination } from '../lib/data'
import { usePageMeta } from '../lib/meta'
import type { ListingKind } from '../lib/types'
import NotFound from './NotFound'

export function DestinationsIndex() {
  usePageMeta('Destinations', 'Explore International Falls, Rainy Lake, Voyageurs National Park and more Northern Minnesota destinations.')
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-6xl leading-none">Destinations</h1>
      <p className="mt-2 max-w-2xl text-deep/80">Start with the border lakes country. Grand Rapids, Bemidji, Leech Lake, Duluth and the North Shore are planned next.</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {getDestinations().map((d) => (
          <Link key={d.slug} to={`/destinations/${d.slug}`} className="group overflow-hidden rounded-sm bg-white ring-1 ring-deep/10 hover:shadow-md">
            <Photo k={d.heroImage} className="h-44 w-full" alt={d.name} />
            <div className="p-5">
              <h2 className="font-display text-3xl leading-none group-hover:text-lake">{d.name}</h2>
              <p className="mt-1 text-sm text-deep/75">{d.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

const sections: { kind: ListingKind; title: string }[] = [
  { kind: 'activity', title: 'Activities & adventures' },
  { kind: 'accommodation', title: 'Places to stay' },
  { kind: 'restaurant', title: 'Restaurants' },
  { kind: 'attraction', title: 'Nearby attractions' },
]

export function DestinationDetail() {
  const { slug = '' } = useParams()
  const d = getDestination(slug)
  usePageMeta(d?.name ?? 'Not found', d?.summary)
  if (!d) return <NotFound />
  const all = getListingsForDestination(d.slug)
  const locals = getBusinesses().filter((b) => b.destinationSlugs.includes(d.slug))
  const related = d.related.map(getDestination).filter(Boolean)

  return (
    <article>
      <header className="relative isolate">
        <div className="absolute inset-0 -z-10"><Photo k={d.heroImage} className="h-full w-full w-full" alt={d.name} /></div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night/80 via-night/30 to-transparent" />
        <div className="container-x pb-12 pt-32 text-white">
          <nav className="text-sm text-ice/80" aria-label="Breadcrumb"><Link to="/destinations">Destinations</Link> / {d.name}</nav>
          <h1 className="mt-2 font-display text-6xl sm:text-7xl leading-[0.9]">{d.name}</h1>
          <p className="mt-2 max-w-2xl text-lg text-ice/90">{d.summary}</p>
        </div>
      </header>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_340px]">
        <div className="space-y-12">
          <section>
            <h2 className="font-display text-4xl leading-none">About {d.name}</h2>
            <p className="mt-3 leading-relaxed text-deep/85">{d.description}</p>
          </section>

          {sections.map(({ kind, title }) => {
            const items = all.filter((l) => l.kind === kind)
            if (!items.length) return null
            return (
              <section key={kind}>
                <div className="mb-4 flex items-end justify-between">
                  <h2 className="font-display text-4xl leading-none">{title}</h2>
                  <Link to={`/search?destination=${d.slug}&kind=${kind}`} className="text-sm font-semibold text-lake">See all →</Link>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">{items.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
              </section>
            )
          })}

          <section>
            <h2 className="font-display text-4xl leading-none">Events</h2>
            <p className="mt-2 text-sm text-deep/70">The events calendar arrives in a later phase.</p>
          </section>
          <section>
            <h2 className="font-display text-4xl leading-none">Suggested itineraries</h2>
            <p className="mt-2 text-sm text-deep/70">Itineraries will be added by the ICEBOX content team and the AI trip planner.</p>
          </section>
        </div>

        <aside className="space-y-6">
          <MapView listings={all} />
          <div className="rounded-sm bg-white p-5 ring-1 ring-deep/10">
            <h2 className="font-display text-2xl leading-none tracking-[0.04em]">Travel information</h2>
            <p className="mt-2 text-sm text-deep/80">{d.travelInfo}</p>
          </div>
          {locals.length > 0 && (
            <div className="rounded-sm bg-white p-5 ring-1 ring-deep/10">
              <h2 className="font-display text-2xl leading-none tracking-[0.04em]">Local businesses</h2>
              <ul className="mt-2 space-y-1 text-sm">
                {locals.map((b) => <li key={b.slug}><Link className="text-lake hover:underline" to={`/businesses/${b.slug}`}>{b.name}</Link></li>)}
              </ul>
            </div>
          )}
          {related.length > 0 && (
            <div className="rounded-sm bg-white p-5 ring-1 ring-deep/10">
              <h2 className="font-display text-2xl leading-none tracking-[0.04em]">Related destinations</h2>
              <ul className="mt-2 space-y-1 text-sm">
                {related.map((r) => <li key={r!.slug}><Link className="text-lake hover:underline" to={`/destinations/${r!.slug}`}>{r!.name}</Link></li>)}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </article>
  )
}
