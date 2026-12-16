import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ListingCard from '../components/ListingCard'
import Photo from '../components/Photo'
import { currentSeason, getDestinations, getFeatured, searchListings } from '../lib/data'
import { usePageMeta } from '../lib/meta'
import { emptyFilters, type Season } from '../lib/types'

const seasonCopy: Record<Season, { title: string; blurb: string; photo: string }> = {
  winter: { title: 'Winter up north', blurb: 'Groomed sled trails, dog teams, heated fish houses and long, dark, starry nights.', photo: 'winter-island' },
  spring: { title: 'Spring on the water', blurb: 'Ice-out, the walleye opener and quiet trails before the summer crowds.', photo: 'kabetogama' },
  summer: { title: 'Long lake days', blurb: 'Pontoons, paddling, island picnics and sunsets that last past ten.', photo: 'boat-wake' },
  fall: { title: 'Northwoods fall', blurb: 'Gold birch, crisp mornings on the dock and a cabin fire at night.', photo: 'lake-view' },
}

const todo = [
  { label: 'Get on the lake', photo: 'boat-bay', to: '/search?category=boat-rentals' },
  { label: 'Go fishing', photo: 'boat-wake', to: '/search?category=fishing-trips' },
  { label: 'Ride the trails', photo: 'snowmobile', to: '/search?category=snowmobiling' },
  { label: 'Mush a dog team', photo: 'dog-sled', to: '/search?category=dog-sledding' },
  { label: 'Stay on a houseboat', photo: 'houseboat', to: '/search?category=houseboats' },
  { label: 'Find a cabin', photo: 'cabin', to: '/search?category=private-cabins' },
]

export default function Home() {
  usePageMeta('', 'Plan a trip to Northern Minnesota: Rainy Lake, Voyageurs National Park, Kabetogama, Crane Lake and more. Adventures, cabins, resorts and local businesses.')
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [season, setSeason] = useState<Season>(currentSeason())
  const seasonal = searchListings({ ...emptyFilters, season }).slice(0, 3)
  const dests = getDestinations()

  return (
    <>
      {/* Hero */}
      <section className="relative isolate flex min-h-[560px] h-[calc(100svh-110px)] max-h-[860px] items-center overflow-hidden">
        <div className="absolute inset-0 -z-10"><Photo k="hero-islands" alt="Islands scattered across a lake in Voyageurs National Park" className="h-full w-full scale-110" eager /></div>
        <div className="absolute inset-0 -z-10 bg-night/55" />
        <div className="container-x py-20 text-center text-white">
          <p className="eyebrow">Rainy Lake to Crane Lake</p>
          <h1 className="mx-auto mt-2 max-w-4xl font-display text-6xl leading-[0.9] sm:text-8xl">Your next northwoods adventure starts here</h1>
          <form className="mx-auto mt-10 flex max-w-2xl flex-col gap-0 bg-white sm:flex-row" role="search"
            onSubmit={(e) => { e.preventDefault(); navigate(`/search${q ? `?q=${encodeURIComponent(q)}` : ''}`) }}>
            <label htmlFor="hero-q" className="sr-only">Search ICEBOX</label>
            <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} className="flex-1 px-5 py-4 text-night focus:outline-none" placeholder="Fishing guides, cabins, snowmobile rentals…" />
            <button className="btn-primary rounded-none">Search</button>
          </form>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/plan-my-trip" className="btn-ghost-light">Plan your trip</Link>
            <Link to="/stay" className="btn-ghost-light">Find a place to stay</Link>
          </div>
        </div>
      </section>

      {/* Intro band */}
      <section className="bg-deep text-white">
        <div className="container-x grid gap-8 py-14 md:grid-cols-[1fr_1.3fr] md:items-center">
          <h2 className="font-display text-5xl leading-none sm:text-6xl">Minnesota wilderness, four seasons a year</h2>
          <p className="text-lg text-white/85">Border lakes country runs from International Falls east through Voyageurs National Park to Crane Lake: thousands of islands, quiet bays, endless forest and small towns that know how to host. ICEBOX puts the outfitters, guides, resorts and cabins that live here in one place.</p>
        </div>
      </section>

      {/* What to do */}
      <section className="container-x py-16">
        <p className="eyebrow">Decide what to do</p>
        <h2 className="font-display text-5xl leading-none">Pick your adventure</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
          {todo.map((t) => (
            <Link key={t.label} to={t.to} className="group relative block aspect-[4/3] overflow-hidden bg-night">
              <Photo k={t.photo} alt={t.label} className="h-full w-full opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
              <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/10 to-transparent" />
              <span className="absolute bottom-4 left-4 right-4 font-display text-3xl leading-none text-white sm:text-4xl">{t.label} <span className="text-ember">→</span></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Destinations */}
      <section className="bg-night py-16 text-white">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">Search by location</p><h2 className="font-display text-5xl leading-none">Where to go</h2></div>
            <Link to="/destinations" className="btn-ghost-light">All destinations</Link>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {dests.map((d, i) => (
              <Link key={d.slug} to={`/destinations/${d.slug}`} className={`group relative block overflow-hidden ${i < 2 ? 'aspect-[4/3] lg:col-span-3 lg:aspect-[16/9]' : 'aspect-[4/3] lg:col-span-2'}`}>
                <Photo k={d.heroImage} alt={d.name} className="h-full w-full transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="font-display text-4xl leading-none">{d.name}</h3>
                  <p className="mt-1 text-sm text-white/80">{d.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Seasonal */}
      <section className="grid lg:grid-cols-2">
        <div className="relative min-h-[320px]">
          <Photo k={seasonCopy[season].photo} alt={seasonCopy[season].title} className="absolute inset-0 h-full w-full" />
        </div>
        <div className="bg-frost px-6 py-14 sm:px-12">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Season">
            {(Object.keys(seasonCopy) as Season[]).map((s) => (
              <button key={s} onClick={() => setSeason(s)} aria-pressed={season === s}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] ${season === s ? 'bg-night text-white' : 'text-deep hover:text-night'}`}>{s}</button>
            ))}
          </div>
          <h2 className="mt-6 font-display text-6xl leading-none">{seasonCopy[season].title}</h2>
          <p className="mt-3 max-w-md text-lg text-deep/80">{seasonCopy[season].blurb}</p>
          <ul className="mt-6 divide-y divide-night/10 border-y border-night/10">
            {seasonal.map(({ listing: l }) => (
              <li key={l.id}><Link to={`/listing/${l.slug}`} className="flex items-center justify-between gap-4 py-3 hover:text-lake">
                <span className="font-display text-2xl leading-none">{l.title}</span><span className="text-sm text-deep/60">{l.destinationSlug.replace(/-/g, ' ')}</span>
              </Link></li>
            ))}
          </ul>
          <Link to={`/search?season=${season}`} className="btn-outline mt-6">See all {season} trips</Link>
        </div>
      </section>

      {/* Featured */}
      <section className="container-x py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">Local favorites</p><h2 className="font-display text-5xl leading-none">Book with locals</h2></div>
          <Link to="/adventures" className="btn-outline">All adventures</Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {getFeatured().slice(0, 6).map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      </section>

      {/* Stay band */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10"><Photo k="houseboat-dock" alt="Houseboat moored in a quiet bay" className="h-full w-full" /></div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night/85 via-night/50 to-transparent" />
        <div className="container-x py-24 text-white">
          <p className="eyebrow">Choose where to stay</p>
          <h2 className="max-w-xl font-display text-6xl leading-[0.9]">Lake cabins, lodges, resorts and houseboats</h2>
          <p className="mt-4 max-w-md text-white/85">Wake up on the water. Book directly with the families and businesses that run them.</p>
          <Link to="/stay" className="btn-primary mt-8">Browse places to stay</Link>
        </div>
      </section>

      {/* Coming soon */}
      <section className="container-x grid gap-px bg-night/10 py-px md:grid-cols-3">
        {[
          { to: '/events', title: 'Events & festivals', text: 'Fishing tournaments, winter festivals and summer celebrations.' },
          { to: '/deals', title: 'Deals & packages', text: 'Lodging plus adventures, bundled by local partners.' },
          { to: '/plan-my-trip', title: 'Trip planner', text: 'Tell us your dates and interests, get a day-by-day plan.' },
        ].map((c) => (
          <Link key={c.to} to={c.to} className="bg-frost p-8 hover:bg-white">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-ember-dark">Coming soon</span>
            <h3 className="mt-2 font-display text-3xl leading-none">{c.title}</h3>
            <p className="mt-2 text-deep/70">{c.text}</p>
          </Link>
        ))}
      </section>

      {/* Business CTA */}
      <section className="bg-pine text-white">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-16 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">For local businesses</p>
            <h2 className="font-display text-5xl leading-none">Run a business up north?</h2>
            <p className="mt-2 max-w-xl text-white/80">Put your guide service, resort, rentals or restaurant in front of visitors while they plan. Plans from $19.99 a month.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/business/register" className="btn-primary">List your business</Link>
            <Link to="/business-with-icebox" className="btn-ghost-light">See plans</Link>
          </div>
        </div>
      </section>
    </>
  )
}
