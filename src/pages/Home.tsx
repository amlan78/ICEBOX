import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ListingCard from '../components/ListingCard'
import Scene from '../components/Scene'
import { currentSeason, getBusinesses, getDestinations, getFeatured, searchListings } from '../lib/data'
import { usePageMeta } from '../lib/meta'
import { emptyFilters, type Season } from '../lib/types'

const seasonCopy: Record<Season, { title: string; blurb: string; theme: string }> = {
  winter: { title: 'Winter in the North', blurb: 'Snowmobile trails, dog sleds, ice fishing and northern lights.', theme: 'aurora' },
  spring: { title: 'Spring thaw', blurb: 'Open water, opening-day fishing and quiet trails.', theme: 'forest' },
  summer: { title: 'Long lake days', blurb: 'Pontoons, paddling, beaches and late sunsets.', theme: 'lake' },
  fall: { title: 'Northwoods color', blurb: 'Golden forests, crisp hikes and cozy cabins.', theme: 'town' },
}

export default function Home() {
  usePageMeta('', 'Discover Northern Minnesota destinations, adventures, places to stay and local businesses.')
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [season, setSeason] = useState<Season>(currentSeason())
  const seasonal = searchListings({ ...emptyFilters, season }).slice(0, 4)

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10"><Scene theme="aurora" className="h-full w-full" label="Northern lights over a forested lake" /></div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night/70 via-night/30 to-transparent" />
        <div className="container-x py-24 text-white sm:py-32">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-aurora">Northern Minnesota</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-6xl">Discover the North. Experience the Adventure.</h1>
          <p className="mt-4 max-w-xl text-lg text-ice/90">Lakes, forests and four real seasons around International Falls, Rainy Lake and Voyageurs National Park.</p>
          <form className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row" role="search"
            onSubmit={(e) => { e.preventDefault(); navigate(`/search${q ? `?q=${encodeURIComponent(q)}` : ''}`) }}>
            <label htmlFor="hero-q" className="sr-only">Search</label>
            <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} className="flex-1 rounded-xl px-4 py-3 text-night focus:outline-none" placeholder="Snowmobiling, cabins, fishing guides…" />
            <button className="btn-primary">Search</button>
          </form>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/adventures" className="btn-ghost-light">Adventures</Link>
            <Link to="/stay" className="btn-ghost-light">Places to stay</Link>
            <Link to="/destinations" className="btn-ghost-light">Destinations</Link>
          </div>
        </div>
      </section>

      {/* Destinations */}
      <section className="container-x py-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-3xl font-bold">Destinations</h2>
          <Link to="/destinations" className="text-sm font-semibold text-lake">All destinations →</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {getDestinations().map((d) => (
            <Link key={d.slug} to={`/destinations/${d.slug}`} className="group relative overflow-hidden rounded-2xl">
              <Scene theme={d.heroImage} className="h-40 transition group-hover:scale-105" label={d.name} />
              <div className="absolute inset-0 bg-gradient-to-t from-night/80 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <h3 className="font-display text-lg font-semibold">{d.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Seasonal */}
      <section className="bg-white py-16">
        <div className="container-x">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold">{seasonCopy[season].title}</h2>
              <p className="text-deep/70">{seasonCopy[season].blurb}</p>
            </div>
            <div className="inline-flex rounded-full bg-frost p-1 ring-1 ring-deep/10" role="group" aria-label="Season">
              {(Object.keys(seasonCopy) as Season[]).map((s) => (
                <button key={s} onClick={() => setSeason(s)} aria-pressed={season === s} className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${season === s ? 'bg-night text-white' : 'text-deep'}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {seasonal.map((r) => <ListingCard key={r.listing.id} listing={r.listing} />)}
          </div>
        </div>
      </section>

      {/* Adventures */}
      <section className="container-x py-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-3xl font-bold">Popular adventures</h2>
          <Link to="/adventures" className="text-sm font-semibold text-lake">All adventures →</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {getFeatured('activity').slice(0, 4).map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      </section>

      {/* Stays */}
      <section className="container-x pb-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-3xl font-bold">Unique places to stay</h2>
          <Link to="/stay" className="text-sm font-semibold text-lake">All stays →</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {getFeatured('accommodation').concat(getFeatured('restaurant')).slice(0, 4).map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      </section>

      {/* Featured businesses */}
      <section className="bg-ice/60 py-16">
        <div className="container-x">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-3xl font-bold">Local businesses</h2>
            <Link to="/businesses" className="text-sm font-semibold text-lake">Directory →</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {getBusinesses().slice(0, 4).map((b) => (
              <Link key={b.slug} to={`/businesses/${b.slug}`} className="rounded-2xl bg-white p-5 ring-1 ring-deep/10 hover:shadow-md">
                <p className="text-xs font-semibold uppercase tracking-wide text-lake">{b.category}</p>
                <h3 className="mt-1 font-display text-lg font-semibold">{b.name}</h3>
                <p className="mt-1 text-sm text-deep/70">{b.city}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Coming soon strip: events, packages, offers, AI planner */}
      <section className="container-x grid gap-4 py-16 md:grid-cols-3">
        {[
          { to: '/events', title: 'Events & festivals', text: 'A regional events calendar is on the way.' },
          { to: '/deals', title: 'Deals & packages', text: 'Bundled stays and adventures from local partners.' },
          { to: '/plan-my-trip', title: 'Plan my trip', text: 'An AI trip planner built on real ICEBOX listings.' },
        ].map((c) => (
          <Link key={c.to} to={c.to} className="rounded-2xl border border-dashed border-deep/30 p-6 hover:bg-white">
            <span className="text-xs font-semibold uppercase tracking-wide text-ember">Coming soon</span>
            <h3 className="mt-1 font-display text-xl font-semibold">{c.title}</h3>
            <p className="mt-1 text-sm text-deep/70">{c.text}</p>
          </Link>
        ))}
      </section>

      {/* Business CTA */}
      <section className="bg-pine text-white">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-bold">Run a business up north?</h2>
            <p className="mt-2 max-w-xl text-white/80">List your adventures, cabins or restaurant and reach visitors planning their trip. Plans start at $19.99/month.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/business/register" className="btn-primary">Register your business</Link>
            <Link to="/business-with-icebox" className="btn-ghost-light">See plans</Link>
          </div>
        </div>
      </section>
    </>
  )
}
