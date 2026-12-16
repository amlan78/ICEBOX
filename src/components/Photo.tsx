import Scene from './Scene'
import { photoUrl } from '../lib/photos'

const fallbackTheme: Record<string, string> = {
  'hero-islands': 'lake', 'lake-view': 'lake', 'boat-bay': 'lake', 'aerial-islands': 'lake', 'winter-trail': 'snow',
  houseboat: 'lake', 'houseboat-dock': 'lake', lodge: 'town', 'rainy-lake': 'lake', 'crane-lake': 'lake', kabetogama: 'forest',
  'boat-wake': 'lake', 'winter-island': 'snow', ranier: 'town', 'ash-river': 'forest', 'dog-sled': 'snow', snowmobile: 'snow', cabin: 'forest',
}

export default function Photo({ k, alt, className = '', eager = false }: { k: string; alt: string; className?: string; eager?: boolean }) {
  const url = /^(https?:|\/|data:)/.test(k) ? k : photoUrl(k)
  if (url) return <img src={url} alt={alt} loading={eager ? 'eager' : 'lazy'} className={`object-cover ${className}`} />
  return <Scene theme={fallbackTheme[k] ?? 'lake'} className={className} label={alt} />
}
