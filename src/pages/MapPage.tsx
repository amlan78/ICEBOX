import { useSearchParams } from 'react-router-dom'
import Filters from '../components/Filters'
import MapView from '../components/MapView'
import { filtersFromParams, filtersToParams, searchListings } from '../lib/data'
import { usePageMeta } from '../lib/meta'

export default function MapPage() {
  usePageMeta('Map', 'See activities, stays, restaurants and attractions across Northern Minnesota on one map.')
  const [params, setParams] = useSearchParams()
  const filters = filtersFromParams(params)
  const results = searchListings(filters)
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-6xl leading-none">Map</h1>
      <p className="mt-2 text-deep/80">Filter by category, distance, price, season and family-friendly options.</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-sm bg-white p-5 ring-1 ring-deep/10"><Filters value={filters} onChange={(f) => setParams(filtersToParams(f), { replace: true })} /></aside>
        <div><MapView listings={results.map((r) => r.listing)} /><p className="mt-2 text-sm text-deep/60">{results.length} places shown. Directions and nearby discovery come with the Google Maps integration.</p></div>
      </div>
    </div>
  )
}
