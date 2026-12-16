// In-memory catalog. Starts with sample seed data; loadCatalog() replaces it with
// live Supabase data when the project is connected. Samples remain only while the
// database has no published listings, so the site never looks empty during setup.
import * as seed from './seed'
import { supabase } from './supabase'
import type { Business, Category, Destination, Listing, PlanTier, Season, Setting } from './types'
import { plans as fallbackPlans, type Plan } from './plans'

export const store = {
  destinations: [...seed.destinations] as Destination[],
  categories: [...seed.categories] as Category[],
  businesses: [...seed.businesses] as Business[],
  listings: [...seed.listings] as Listing[],
  plans: [...fallbackPlans] as Plan[],
  live: false,
}

const photoByCategory: Record<string, string> = {
  activity: 'boat-bay', accommodation: 'cabin', restaurant: 'ranier', attraction: 'aerial-islands',
}

type Row = Record<string, unknown>

export async function loadCatalog() {
  if (!supabase) return
  const [d, c, p, l, b] = await Promise.all([
    supabase.from('destinations').select('*').order('sort_order'),
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('plans').select('*').order('sort_order'),
    supabase.from('listings').select('*, listing_media(url, sort_order), destinations(slug), categories(slug), businesses(slug)').eq('status', 'published'),
    supabase.from('public_businesses').select('*'),
  ])
  if (d.error || c.error) return // keep seed data if the API is unreachable

  const seedDest = Object.fromEntries(seed.destinations.map((x) => [x.slug, x]))
  store.destinations = (d.data as Row[]).map((r) => ({
    id: String(r.id), slug: String(r.slug), name: String(r.name), summary: String(r.summary),
    description: String(r.description), travelInfo: String(r.travel_info),
    heroImage: (r.hero_image_url as string) || seedDest[String(r.slug)]?.heroImage || 'lake-view',
    lat: Number(r.lat), lng: Number(r.lng), related: seedDest[String(r.slug)]?.related ?? [],
  }))
  store.categories = (c.data as Row[]).map((r) => ({ slug: String(r.slug), name: String(r.name), kind: r.kind as Category['kind'], group: String(r.group_name ?? '') }))
  if (!p.error && p.data?.length) {
    store.plans = (p.data as Row[]).map((r) => ({
      tier: r.tier as PlanTier, name: String(r.name), monthly: Number(r.monthly_price), annual: Number(r.annual_price),
      maxListings: r.max_listings == null ? null : Number(r.max_listings), features: r.features as [string, string][],
    }))
  }

  const destById = Object.fromEntries((d.data as Row[]).map((r) => [String(r.id), String(r.slug)]))
  const liveBiz: Business[] = ((b.data ?? []) as Row[]).map((r) => ({
    id: String(r.id), slug: String(r.slug), name: String(r.name), category: String(r.business_category),
    city: String(r.city ?? ''), description: String(r.description), website: (r.website as string) || undefined,
    phone: (r.phone as string) || undefined,
    destinationSlugs: ((r.service_destination_ids as string[]) ?? []).map((id) => destById[id]).filter(Boolean),
    isSample: false,
  }))
  const liveListings: Listing[] = ((l.data ?? []) as Row[]).map((r) => {
    const media = ((r.listing_media as Row[]) ?? []).sort((a, z) => Number(a.sort_order) - Number(z.sort_order))
    return {
      id: String(r.id), slug: String(r.slug), kind: r.kind as Listing['kind'], title: String(r.title),
      summary: String(r.summary), description: String(r.description),
      categorySlug: String((r.categories as Row | null)?.slug ?? ''),
      destinationSlug: String((r.destinations as Row | null)?.slug ?? ''),
      businessSlug: (r.businesses as Row | null)?.slug as string | undefined,
      lat: Number(r.lat ?? 48.5), lng: Number(r.lng ?? -93),
      priceFrom: r.price_from == null ? undefined : Number(r.price_from),
      priceTo: r.price_to == null ? undefined : Number(r.price_to),
      priceUnit: (r.price_unit as string) || undefined,
      seasons: (r.seasons as Season[]) ?? [], setting: r.setting as Setting,
      familyFriendly: Boolean(r.family_friendly), petFriendly: Boolean(r.pet_friendly),
      offer: r.has_offer ? String(r.offer_text ?? 'Special offer') : undefined,
      bookingUrl: (r.booking_url as string) || undefined,
      rating: r.rating_avg == null ? undefined : Number(r.rating_avg), ratingCount: Number(r.rating_count ?? 0),
      featured: Boolean(r.is_featured), image: String(media[0]?.url ?? photoByCategory[String(r.kind)]),
      details: (r.details as Record<string, string>) ?? {}, isSample: false,
    }
  })

  if (liveListings.length > 0) {
    store.listings = liveListings
    store.businesses = liveBiz
    store.live = true
  } else if (liveBiz.length > 0) {
    store.businesses = [...liveBiz, ...seed.businesses]
  }
}
