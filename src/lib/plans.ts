// SRS 9.1 proposed plans. Admin-configurable in Phase 2 (stored in a plans table, billed via Stripe).
import type { PlanTier } from './types'

export const plans: { tier: PlanTier; name: string; monthly: number; features: [string, string][] }[] = [
  { tier: 'starter', name: 'Starter', monthly: 19.99, features: [['Business profile', 'Yes'], ['Photos & videos', 'Basic'], ['Search listing', 'Yes'], ['Activity listings', 'Basic'], ['Booking management', 'Contact links'], ['Special promotions', 'No'], ['Featured placement', 'No'], ['Analytics', 'Basic'], ['Staff accounts', '1']] },
  { tier: 'professional', name: 'Professional', monthly: 49.99, features: [['Business profile', 'Yes'], ['Photos & videos', 'Enhanced'], ['Search listing', 'Yes'], ['Activity listings', 'Multiple'], ['Booking management', 'Yes'], ['Special promotions', 'Yes'], ['Featured placement', 'Limited'], ['Analytics', 'Standard'], ['Staff accounts', '2']] },
  { tier: 'premium', name: 'Premium', monthly: 99.99, features: [['Business profile', 'Yes'], ['Photos & videos', 'Enhanced'], ['Search listing', 'Priority'], ['Activity listings', 'Multiple'], ['Booking management', 'Advanced'], ['Special promotions', 'Yes'], ['Featured placement', 'Priority'], ['Analytics', 'Advanced'], ['Staff accounts', 'Multiple']] },
]
