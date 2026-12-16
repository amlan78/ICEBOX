// Fallback copy of the plans table (SRS 9.1). Live values come from Supabase `plans`.
import type { PlanTier } from './types'

export interface Plan {
  tier: PlanTier
  name: string
  monthly: number
  annual: number
  maxListings: number | null
  features: [string, string][]
}

export const plans: Plan[] = [
  { tier: 'starter', name: 'Starter', monthly: 19.99, annual: 199, maxListings: 2, features: [['Business profile', 'Yes'], ['Photos & videos', 'Basic'], ['Search listing', 'Yes'], ['Activity listings', 'Basic (2)'], ['Booking management', 'Contact links'], ['Special promotions', 'No'], ['Featured placement', 'No'], ['Analytics', 'Basic'], ['Staff accounts', '1']] },
  { tier: 'professional', name: 'Professional', monthly: 49.99, annual: 499, maxListings: 15, features: [['Business profile', 'Yes'], ['Photos & videos', 'Enhanced'], ['Search listing', 'Yes'], ['Activity listings', 'Multiple (15)'], ['Booking management', 'Yes'], ['Special promotions', 'Yes'], ['Featured placement', 'Limited'], ['Analytics', 'Standard'], ['Staff accounts', '2']] },
  { tier: 'premium', name: 'Premium', monthly: 99.99, annual: 999, maxListings: null, features: [['Business profile', 'Yes'], ['Photos & videos', 'Enhanced'], ['Search listing', 'Priority'], ['Activity listings', 'Unlimited'], ['Booking management', 'Advanced'], ['Special promotions', 'Yes'], ['Featured placement', 'Priority'], ['Analytics', 'Advanced'], ['Staff accounts', 'Multiple']] },
]
