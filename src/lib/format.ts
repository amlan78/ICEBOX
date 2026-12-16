import type { Listing } from './types'

export function formatPrice(l: Listing) {
  if (l.priceFrom == null) return 'Free / varies'
  const from = `$${l.priceFrom.toLocaleString()}`
  const range = l.priceTo ? `${from}–$${l.priceTo.toLocaleString()}` : `From ${from}`
  return l.priceUnit ? `${range} ${l.priceUnit}` : range
}
