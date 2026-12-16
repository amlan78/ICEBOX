// Real photography lives in src/assets/photos/<key>.jpg (see sources.json).
// Any key without a file falls back to an illustrated scene.
import credits from '../assets/photos/credits.json'

const files = import.meta.glob('../assets/photos/*.jpg', { eager: true, import: 'default' }) as Record<string, string>
const byKey: Record<string, string> = {}
for (const [path, url] of Object.entries(files)) byKey[path.split('/').pop()!.replace('.jpg', '')] = url

export const photoUrl = (key?: string) => (key ? byKey[key] : undefined)
export const photoCredit = (key?: string) => (key ? (credits as Record<string, string>)[key] : undefined)
export const allCredits = () => Object.entries(credits as Record<string, string>).filter(([k]) => byKey[k])
