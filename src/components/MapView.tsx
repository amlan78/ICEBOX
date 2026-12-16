// Schematic map of the initial region (no API key needed). Replace with
// Google Maps in Phase 4 (interactive maps) once a Maps key is configured.
import { Link } from 'react-router-dom'
import { getDestinations } from '../lib/data'
import type { Listing } from '../lib/types'

const bounds = { minLat: 48.2, maxLat: 48.7, minLng: -93.7, maxLng: -92.35 }
const project = (lat: number, lng: number) => ({
  x: ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 100,
  y: (1 - (lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * 100,
})
const kindColor: Record<string, string> = { activity: '#e0793a', accommodation: '#1f6f9f', restaurant: '#b5446e', attraction: '#1f4d3a' }

export default function MapView({ listings }: { listings: Listing[] }) {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#cfe6d8] to-[#a9d3c0] ring-1 ring-deep/10">
      <div className="absolute inset-x-0 top-0 h-[22%] bg-[#9cc9e3]/70" aria-hidden />
      <span className="absolute left-3 top-2 text-[10px] font-semibold uppercase tracking-widest text-deep/60">Ontario, Canada</span>
      {getDestinations().map((d) => {
        const p = project(d.lat, d.lng)
        return (
          <span key={d.slug} className="absolute -translate-x-1/2 translate-y-2 text-[11px] font-semibold text-pine" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
            {d.name}
          </span>
        )
      })}
      {listings.map((l) => {
        const p = project(l.lat, l.lng)
        return (
          <Link key={l.id} to={`/listing/${l.slug}`} title={l.title} aria-label={l.title}
            className="group absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow" style={{ left: `${p.x}%`, top: `${p.y}%`, background: kindColor[l.kind] }}>
            <span className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-night px-2 py-1 text-xs text-white group-hover:block group-focus:block">{l.title}</span>
          </Link>
        )
      })}
      <div className="absolute bottom-2 right-2 flex gap-3 rounded-lg bg-white/90 px-3 py-1.5 text-[11px]">
        {Object.entries(kindColor).map(([k, c]) => (
          <span key={k} className="flex items-center gap-1 capitalize"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />{k}</span>
        ))}
      </div>
      <span className="absolute bottom-2 left-3 text-[10px] text-deep/60">Schematic map. Interactive Google Map arrives in Phase 4.</span>
    </div>
  )
}
