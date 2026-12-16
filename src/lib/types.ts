export type Season = 'winter' | 'spring' | 'summer' | 'fall'
export type ListingKind = 'activity' | 'accommodation' | 'restaurant' | 'attraction'
export type Setting = 'indoor' | 'outdoor' | 'both'
export type PlanTier = 'starter' | 'professional' | 'premium'

export interface Destination {
  id: string
  slug: string
  name: string
  summary: string
  description: string
  travelInfo: string
  heroImage: string
  lat: number
  lng: number
  related: string[] // slugs
}

export interface Category {
  slug: string
  name: string
  kind: ListingKind
  group: string
}

export interface Business {
  id: string
  slug: string
  name: string
  category: string
  city: string
  description: string
  website?: string
  phone?: string
  destinationSlugs: string[]
  isSample: boolean
}

export interface Listing {
  id: string
  slug: string
  kind: ListingKind
  title: string
  summary: string
  description: string
  categorySlug: string
  destinationSlug: string
  businessSlug?: string
  lat: number
  lng: number
  priceFrom?: number
  priceTo?: number
  priceUnit?: string
  seasons: Season[]
  setting: Setting
  familyFriendly: boolean
  petFriendly: boolean
  offer?: string
  bookingUrl?: string
  rating?: number
  ratingCount: number
  featured: boolean
  image: string
  details: Record<string, string | number>
  isSample: boolean
}

export interface SearchFilters {
  q: string
  kind: ListingKind | ''
  destination: string
  category: string
  season: Season | ''
  maxPrice: number | null
  minRating: number | null
  familyFriendly: boolean
  petFriendly: boolean
  setting: Setting | ''
  offersOnly: boolean
  near: string // destination slug used as origin for distance
  maxDistanceMiles: number | null
}

export const emptyFilters: SearchFilters = {
  q: '',
  kind: '',
  destination: '',
  category: '',
  season: '',
  maxPrice: null,
  minRating: null,
  familyFriendly: false,
  petFriendly: false,
  setting: '',
  offersOnly: false,
  near: '',
  maxDistanceMiles: null,
}

export type AppRole = 'customer' | 'business_owner' | 'business_staff' | 'local_rep' | 'content_manager' | 'admin'
export type BusinessStatus = 'pending' | 'approved' | 'rejected' | 'suspended' | 'deactivated'
export type SubscriptionStatus = 'trial' | 'active' | 'past_due' | 'canceling' | 'canceled' | 'suspended'
