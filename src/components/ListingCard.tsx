import { Link } from 'react-router-dom'
import Photo from './Photo'
import { getCategory, getDestination } from '../lib/data'
import { formatPrice } from '../lib/format'
import type { Listing } from '../lib/types'

export default function ListingCard({ listing, distanceMiles }: { listing: Listing; distanceMiles?: number }) {
  const cat = getCategory(listing.categorySlug)
  const dest = getDestination(listing.destinationSlug)
  return (
    <Link to={`/listing/${listing.slug}`} className="group flex flex-col overflow-hidden rounded-sm bg-white shadow-[0_1px_0_rgba(10,31,48,0.08)] transition hover:shadow-xl">
      <div className="relative overflow-hidden">
        <Photo k={listing.image} alt={listing.title} className="h-52 w-full transition duration-500 group-hover:scale-105" />
        <span className="absolute left-0 top-4 bg-night/85 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-white">{cat?.name}</span>
        {listing.offer && <span className="absolute right-3 top-4 bg-ember px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-night">Deal</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lake">
          {dest?.name}{distanceMiles != null && ` · ${distanceMiles.toFixed(0)} mi`}
        </p>
        <h3 className="font-display text-3xl leading-none text-night group-hover:text-lake">{listing.title}</h3>
        <p className="mt-1 text-[15px] text-deep/80">{listing.summary}</p>
        <div className="mt-auto flex items-end justify-between border-t border-night/10 pt-3 text-sm">
          <span className="font-semibold">{formatPrice(listing)}</span>
          {listing.rating != null && <span aria-label={`Rated ${listing.rating} out of 5`}><span className="text-ember-dark">★</span> {listing.rating.toFixed(1)}</span>}
        </div>
        {listing.isSample && <span className="mt-2 text-[11px] text-deep/50">Sample listing</span>}
      </div>
    </Link>
  )
}
