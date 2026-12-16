import { getCategories, getDestinations } from '../lib/data'
import type { ListingKind, SearchFilters } from '../lib/types'

interface Props {
  value: SearchFilters
  onChange: (f: SearchFilters) => void
  lockKind?: ListingKind
}

export default function Filters({ value: f, onChange, lockKind }: Props) {
  const set = <K extends keyof SearchFilters>(k: K, v: SearchFilters[K]) => onChange({ ...f, [k]: v })
  const kind = lockKind ?? (f.kind || undefined)
  const cats = getCategories(kind)
  const groups = [...new Set(cats.map((c) => c.group))]

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()} aria-label="Filters">
      <div>
        <label className="label" htmlFor="f-q">Keyword</label>
        <input id="f-q" className="field" value={f.q} onChange={(e) => set('q', e.target.value)} placeholder="e.g. fishing, cabin, sled" />
      </div>
      {!lockKind && (
        <div>
          <label className="label" htmlFor="f-kind">Type</label>
          <select id="f-kind" className="field" value={f.kind} onChange={(e) => onChange({ ...f, kind: e.target.value as SearchFilters['kind'], category: '' })}>
            <option value="">Everything</option>
            <option value="activity">Activities & adventures</option>
            <option value="accommodation">Places to stay</option>
            <option value="restaurant">Restaurants</option>
            <option value="attraction">Attractions</option>
          </select>
        </div>
      )}
      <div>
        <label className="label" htmlFor="f-dest">Location</label>
        <select id="f-dest" className="field" value={f.destination} onChange={(e) => set('destination', e.target.value)}>
          <option value="">All destinations</option>
          {getDestinations().map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label" htmlFor="f-near">Distance from</label>
          <select id="f-near" className="field" value={f.near} onChange={(e) => set('near', e.target.value)}>
            <option value="">Anywhere</option>
            {getDestinations().map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="f-within">Within</label>
          <select id="f-within" className="field" value={f.maxDistanceMiles ?? ''} disabled={!f.near} onChange={(e) => set('maxDistanceMiles', e.target.value ? Number(e.target.value) : null)}>
            <option value="">Any</option>
            {[10, 25, 50, 100].map((m) => <option key={m} value={m}>{m} mi</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="f-cat">Category</label>
        <select id="f-cat" className="field" value={f.category} onChange={(e) => set('category', e.target.value)}>
          <option value="">All categories</option>
          {groups.map((g) => (
            <optgroup key={g} label={g}>
              {cats.filter((c) => c.group === g).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label" htmlFor="f-season">Season</label>
          <select id="f-season" className="field" value={f.season} onChange={(e) => set('season', e.target.value as SearchFilters['season'])}>
            <option value="">Any</option>
            <option value="winter">Winter</option>
            <option value="spring">Spring</option>
            <option value="summer">Summer</option>
            <option value="fall">Fall</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="f-setting">Indoor / outdoor</label>
          <select id="f-setting" className="field" value={f.setting} onChange={(e) => set('setting', e.target.value as SearchFilters['setting'])}>
            <option value="">Either</option>
            <option value="indoor">Indoor</option>
            <option value="outdoor">Outdoor</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label" htmlFor="f-price">Max price</label>
          <select id="f-price" className="field" value={f.maxPrice ?? ''} onChange={(e) => set('maxPrice', e.target.value ? Number(e.target.value) : null)}>
            <option value="">Any</option>
            {[25, 50, 100, 200, 500].map((p) => <option key={p} value={p}>Up to ${p}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="f-rating">Rating</label>
          <select id="f-rating" className="field" value={f.minRating ?? ''} onChange={(e) => set('minRating', e.target.value ? Number(e.target.value) : null)}>
            <option value="">Any</option>
            {[4, 4.5].map((r) => <option key={r} value={r}>{r}+ stars</option>)}
          </select>
        </div>
      </div>
      <fieldset className="space-y-2 text-sm">
        <legend className="label">Good for</legend>
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.familyFriendly} onChange={(e) => set('familyFriendly', e.target.checked)} /> Family-friendly</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.petFriendly} onChange={(e) => set('petFriendly', e.target.checked)} /> Pet-friendly</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.offersOnly} onChange={(e) => set('offersOnly', e.target.checked)} /> Special offers only</label>
      </fieldset>
      <p className="text-xs text-deep/60">Date and availability filters arrive with booking in Phase 3.</p>
    </form>
  )
}
