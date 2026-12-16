import { Link } from 'react-router-dom'
import Scene from './Scene'
import { getCategory, getDestination } from '../lib/data'
import { formatPrice } from '../lib/format'
import type { Listing } from '../lib/types'
import SampleBadge from './SampleBadge'

export default function ListingCard({ listing, distanceMiles }: { listing: Listing; distanceMiles?: number }) {
  const cat = getCategory(listing.categorySlug)
  const dest = getDestination(listing.destinationSlug)
  return (
    <Link to={`/listing/${listing.slug}`} className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-deep/10 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative">
        <Scene theme={listing.image} className="h-40" label={listing.title} />
        {listing.offer && <span className="absolute left-3 top-3 rounded-full bg-ember px-2.5 py-1 text-xs font-semibold text-white">Offer</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-lake">
          <span className="font-semibold uppercase tracking-wide">{cat?.name}</span>
          {listing.isSample && <SampleBadge />}
        </div>
        <h3 className="font-display text-lg font-semibold leading-snug group-hover:text-lake">{listing.title}</h3>
        <p className="text-sm text-deep/80">{listing.summary}</p>
        <div className="mt-auto flex items-end justify-between pt-3 text-sm">
          <div>
            <div className="font-semibold">{formatPrice(listing)}</div>
            <div className="text-xs text-deep/60">
              {dest?.name}
              {distanceMiles != null && ` · ${distanceMiles.toFixed(0)} mi away`}
            </div>
          </div>
          {listing.rating != null && (
            <div className="text-right text-xs" aria-label={`Rated ${listing.rating} out of 5`}>
              <span className="font-semibold text-night">★ {listing.rating.toFixed(1)}</span>
              <span className="text-deep/60"> ({listing.ratingCount})</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
