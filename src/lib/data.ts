// Data access. In demo mode everything reads from seed.ts; with Supabase
// configured, catalog reads still use seed data until real listings exist,
// while auth and registration go to Supabase. Swap each function's body for
// a Supabase query once the tables are populated (see supabase/migrations).
import { businesses, categories, destinations, listings } from './seed'
import { milesBetween } from './geo'
import type { Listing, ListingKind, SearchFilters } from './types'

export const getDestinations = () => destinations
export const getDestination = (slug: string) => destinations.find((d) => d.slug === slug)
export const getCategories = (kind?: ListingKind) => (kind ? categories.filter((c) => c.kind === kind) : categories)
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug)
export const getBusinesses = () => businesses
export const getBusiness = (slug: string) => businesses.find((b) => b.slug === slug)
export const getListing = (slug: string) => listings.find((l) => l.slug === slug)
export const getListingsForBusiness = (slug: string) => listings.filter((l) => l.businessSlug === slug)
export const getListingsForDestination = (slug: string, kind?: ListingKind) =>
  listings.filter((l) => l.destinationSlug === slug && (!kind || l.kind === kind))
export const getFeatured = (kind?: ListingKind) => listings.filter((l) => l.featured && (!kind || l.kind === kind))

export interface SearchResult {
  listing: Listing
  distanceMiles?: number
}

export function searchListings(f: SearchFilters): SearchResult[] {
  const q = f.q.trim().toLowerCase()
  const origin = f.near ? getDestination(f.near) : undefined
  const results: SearchResult[] = []

  for (const l of listings) {
    if (f.kind && l.kind !== f.kind) continue
    if (f.destination && l.destinationSlug !== f.destination) continue
    if (f.category && l.categorySlug !== f.category) continue
    if (f.season && !l.seasons.includes(f.season)) continue
    if (f.maxPrice != null && (l.priceFrom == null || l.priceFrom > f.maxPrice)) continue
    if (f.minRating != null && (l.rating == null || l.rating < f.minRating)) continue
    if (f.familyFriendly && !l.familyFriendly) continue
    if (f.petFriendly && !l.petFriendly) continue
    if (f.setting && l.setting !== f.setting && l.setting !== 'both') continue
    if (f.offersOnly && !l.offer) continue
    if (q) {
      const cat = getCategory(l.categorySlug)?.name ?? ''
      const dest = getDestination(l.destinationSlug)?.name ?? ''
      const biz = l.businessSlug ? getBusiness(l.businessSlug)?.name ?? '' : ''
      const hay = `${l.title} ${l.summary} ${l.description} ${cat} ${dest} ${biz}`.toLowerCase()
      if (!q.split(/\s+/).every((t) => hay.includes(t))) continue
    }
    const distanceMiles = origin ? milesBetween(origin, l) : undefined
    if (origin && f.maxDistanceMiles != null && distanceMiles! > f.maxDistanceMiles) continue
    results.push({ listing: l, distanceMiles })
  }

  return results.sort((a, b) =>
    a.distanceMiles != null && b.distanceMiles != null
      ? a.distanceMiles - b.distanceMiles
      : Number(b.listing.featured) - Number(a.listing.featured) || (b.listing.rating ?? 0) - (a.listing.rating ?? 0),
  )
}

export function filtersFromParams(p: URLSearchParams): SearchFilters {
  const num = (k: string) => (p.get(k) ? Number(p.get(k)) : null)
  return {
    q: p.get('q') ?? '',
    kind: (p.get('kind') as SearchFilters['kind']) ?? '',
    destination: p.get('destination') ?? '',
    category: p.get('category') ?? '',
    season: (p.get('season') as SearchFilters['season']) ?? '',
    maxPrice: num('maxPrice'),
    minRating: num('minRating'),
    familyFriendly: p.get('family') === '1',
    petFriendly: p.get('pets') === '1',
    setting: (p.get('setting') as SearchFilters['setting']) ?? '',
    offersOnly: p.get('offers') === '1',
    near: p.get('near') ?? '',
    maxDistanceMiles: num('within'),
  }
}

export function filtersToParams(f: SearchFilters): URLSearchParams {
  const p = new URLSearchParams()
  if (f.q) p.set('q', f.q)
  if (f.kind) p.set('kind', f.kind)
  if (f.destination) p.set('destination', f.destination)
  if (f.category) p.set('category', f.category)
  if (f.season) p.set('season', f.season)
  if (f.maxPrice != null) p.set('maxPrice', String(f.maxPrice))
  if (f.minRating != null) p.set('minRating', String(f.minRating))
  if (f.familyFriendly) p.set('family', '1')
  if (f.petFriendly) p.set('pets', '1')
  if (f.setting) p.set('setting', f.setting)
  if (f.offersOnly) p.set('offers', '1')
  if (f.near) p.set('near', f.near)
  if (f.maxDistanceMiles != null) p.set('within', String(f.maxDistanceMiles))
  return p
}

export function currentSeason(d = new Date()): 'winter' | 'spring' | 'summer' | 'fall' {
  const m = d.getMonth()
  if (m === 11 || m <= 2) return 'winter'
  if (m <= 4) return 'spring'
  if (m <= 8) return 'summer'
  return 'fall'
}
