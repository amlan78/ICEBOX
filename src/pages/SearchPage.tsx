import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Filters from '../components/Filters'
import ListingCard from '../components/ListingCard'
import MapView from '../components/MapView'
import { filtersFromParams, filtersToParams, searchListings } from '../lib/data'
import { usePageMeta } from '../lib/meta'
import { emptyFilters, type ListingKind, type SearchFilters } from '../lib/types'

interface Props {
  title?: string
  intro?: string
  kind?: ListingKind
}

export default function SearchPage({ title = 'Search Northern Minnesota', intro, kind }: Props) {
  usePageMeta(title, intro)
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<'list' | 'map'>('list')
  const [showFilters, setShowFilters] = useState(false)
  const filters: SearchFilters = { ...filtersFromParams(params), ...(kind ? { kind } : {}) }
  const key = params.toString()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const results = useMemo(() => searchListings(filters), [key, kind])

  const update = (f: SearchFilters) => {
    const p = filtersToParams(f)
    if (kind) p.delete('kind')
    setParams(p, { replace: true })
  }

  return (
    <div className="container-x py-10">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-deep/80">{intro}</p>}
      </header>
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside>
          <button className="btn-outline mb-4 w-full lg:hidden" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}>
            {showFilters ? 'Hide filters' : 'Show filters'}
          </button>
          <div className={`${showFilters ? 'block' : 'hidden'} rounded-2xl bg-white p-5 ring-1 ring-deep/10 lg:block`}>
            <Filters value={filters} onChange={update} lockKind={kind} />
            <button className="mt-4 text-sm font-medium text-lake underline" onClick={() => update({ ...emptyFilters })}>Clear all filters</button>
          </div>
        </aside>
        <section aria-live="polite">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-deep/70">{results.length} {results.length === 1 ? 'result' : 'results'}</p>
            <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-deep/10" role="group" aria-label="View">
              {(['list', 'map'] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${view === v ? 'bg-night text-white' : 'text-deep'}`}>{v}</button>
              ))}
            </div>
          </div>
          {view === 'map' && <div className="mb-6"><MapView listings={results.map((r) => r.listing)} /></div>}
          {results.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-deep/10">
              <p className="font-display text-xl">Nothing matches those filters yet.</p>
              <p className="mt-1 text-sm text-deep/70">Try widening the location or clearing a filter.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((r) => <ListingCard key={r.listing.id} listing={r.listing} distanceMiles={r.distanceMiles} />)}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
