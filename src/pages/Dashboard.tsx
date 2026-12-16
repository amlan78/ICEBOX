import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { callFunction, money } from '../lib/account'
import { useAuth } from '../lib/auth'
import { getCategories, getDestinations, getPlans } from '../lib/data'
import { usePageMeta } from '../lib/meta'
import { slugify } from '../lib/seed'
import { isDemoMode, supabase } from '../lib/supabase'
import type { ListingKind, Season } from '../lib/types'

type Row = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const statusCopy: Record<string, [string, string]> = {
  pending: ['Pending review', 'bg-amber-100 text-amber-900'],
  approved: ['Approved', 'bg-emerald-100 text-emerald-900'],
  rejected: ['Not approved', 'bg-red-100 text-red-900'],
  suspended: ['Suspended', 'bg-red-100 text-red-900'],
  deactivated: ['Deactivated', 'bg-gray-200 text-gray-800'],
  trial: ['Free trial', 'bg-sky-100 text-sky-900'],
  active: ['Active', 'bg-emerald-100 text-emerald-900'],
  past_due: ['Payment due', 'bg-amber-100 text-amber-900'],
  canceling: ['Cancels at period end', 'bg-amber-100 text-amber-900'],
  canceled: ['Canceled', 'bg-gray-200 text-gray-800'],
}

export function Badge({ s }: { s: string }) {
  const [label, cls] = statusCopy[s] ?? [s, 'bg-gray-100']
  return <span className={`inline-block rounded-sm px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${cls}`}>{label}</span>
}

export default function Dashboard() {
  usePageMeta('Business dashboard')
  const { session, loading } = useAuth()
  const [params] = useSearchParams()
  const [businesses, setBusinesses] = useState<Row[] | null>(null)
  const [activeId, setActiveId] = useState<string>('')
  const [tab, setTab] = useState<'overview' | 'profile' | 'listings' | 'billing'>('overview')

  const load = useCallback(async () => {
    if (!supabase || !session) return
    const { data: members } = await supabase.from('business_members').select('business_id').eq('user_id', session.user.id)
    const ids = (members ?? []).map((m) => m.business_id)
    if (!ids.length) return setBusinesses([])
    const { data } = await supabase.from('businesses').select('*, subscriptions(*), business_private(*)').in('id', ids).order('created_at')
    setBusinesses(data ?? [])
    setActiveId((cur) => cur || data?.[0]?.id || '')
  }, [session])
  useEffect(() => { load() }, [load])

  if (isDemoMode) return <Shell><p className="text-deep/80">Preview mode: the dashboard needs Supabase connected.</p></Shell>
  if (loading) return <Shell><p>Loading…</p></Shell>
  if (!session) return <Navigate to="/login?next=/dashboard" replace />
  if (!businesses) return <Shell><p>Loading your businesses…</p></Shell>
  if (!businesses.length) {
    return (
      <Shell>
        <p className="text-lg text-deep/80">You haven't registered a business yet.</p>
        <Link to="/business/register" className="btn-primary mt-6">Register your business</Link>
      </Shell>
    )
  }
  const biz = businesses.find((b) => b.id === activeId) ?? businesses[0]
  const sub = Array.isArray(biz.subscriptions) ? biz.subscriptions[0] : biz.subscriptions

  return (
    <Shell>
      {params.get('billing') === 'success' && <p className="mb-6 rounded-sm bg-emerald-50 px-4 py-3 text-emerald-900">Thanks! Your subscription is being activated. It can take a minute to show here.</p>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          {businesses.length > 1 ? (
            <select className="field max-w-xs" value={biz.id} onChange={(e) => setActiveId(e.target.value)} aria-label="Business">
              {businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          ) : <h2 className="font-display text-4xl leading-none">{biz.name}</h2>}
          <div className="mt-2 flex gap-2"><Badge s={biz.status} />{sub && <Badge s={sub.status} />}</div>
        </div>
        <Link to="/business/register" className="btn-outline">Add another business</Link>
      </div>

      <nav className="mt-8 flex flex-wrap gap-1 border-b border-night/10" aria-label="Dashboard sections">
        {(['overview', 'profile', 'listings', 'billing'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-current={tab === t}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-bold uppercase tracking-[0.12em] ${tab === t ? 'border-ember text-night' : 'border-transparent text-deep/60 hover:text-night'}`}>{t}</button>
        ))}
      </nav>
      <div className="mt-8">
        {tab === 'overview' && <Overview biz={biz} sub={sub} go={setTab} />}
        {tab === 'profile' && <ProfileForm biz={biz} onSaved={load} />}
        {tab === 'listings' && <Listings biz={biz} sub={sub} />}
        {tab === 'billing' && <Billing biz={biz} sub={sub} />}
      </div>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-x py-12">
      <p className="eyebrow">For local businesses</p>
      <h1 className="font-display text-6xl leading-none">Business dashboard</h1>
      <div className="mt-8">{children}</div>
    </div>
  )
}

function Overview({ biz, sub, go }: { biz: Row; sub: Row | undefined; go: (t: 'profile' | 'listings' | 'billing') => void }) {
  const steps = [
    { done: true, label: 'Register your business' },
    { done: biz.status === 'approved', label: biz.status === 'pending' ? 'ICEBOX reviews your application (usually 1–2 business days)' : biz.status === 'approved' ? 'Approved by ICEBOX' : `Application ${biz.status}${biz.status_reason ? `: ${biz.status_reason}` : ''}` },
    { done: !!sub && ['trial', 'active', 'canceling'].includes(sub.status), label: 'Choose a plan', action: () => go('billing') },
    { done: false, label: 'Add and publish your listings', action: () => go('listings') },
  ]
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <ol className="space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="flex items-center gap-4 rounded-sm bg-white p-4 ring-1 ring-night/10">
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${s.done ? 'bg-pine text-white' : 'bg-frost text-deep ring-1 ring-night/20'}`}>{s.done ? '✓' : i + 1}</span>
            <span className="flex-1">{s.label}</span>
            {s.action && !s.done && biz.status === 'approved' && <button onClick={s.action} className="btn-outline py-1.5!">Start</button>}
          </li>
        ))}
      </ol>
      <div className="rounded-sm bg-night p-6 text-white">
        <h3 className="font-display text-3xl">Your plan</h3>
        {sub ? (
          <>
            <p className="mt-2 text-2xl font-semibold capitalize">{sub.tier}</p>
            <p className="text-sm text-white/70">{sub.status === 'trial' && sub.trial_ends_at ? `Free trial until ${new Date(sub.trial_ends_at).toLocaleDateString()}` : sub.current_period_end ? `Renews ${new Date(sub.current_period_end).toLocaleDateString()}` : ''}</p>
          </>
        ) : <p className="mt-2 text-white/80">No plan yet.</p>}
        <button onClick={() => go('billing')} className="btn-primary mt-6 w-full">Plans & billing</button>
      </div>
    </div>
  )
}

function ProfileForm({ biz, onSaved }: { biz: Row; onSaved: () => void }) {
  const [msg, setMsg] = useState('')
  const priv = Array.isArray(biz.business_private) ? biz.business_private[0] : biz.business_private
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const v = (k: string) => String(fd.get(k) ?? '').trim() || null
    const { error } = await supabase!.from('businesses').update({
      name: v('name'), description: v('description') ?? '', email: v('email'), phone: v('phone'),
      website: v('website'), address: v('address'), city: v('city'), postal_code: v('zip'),
    }).eq('id', biz.id)
    if (!error && priv) await supabase!.from('business_private').update({ contact_name: v('contact') ?? priv.contact_name }).eq('business_id', biz.id)
    setMsg(error ? error.message : 'Saved.')
    if (!error) onSaved()
  }
  const f = (name: string, label: string, value: string | null, type = 'text') => (
    <div><label className="label" htmlFor={`p-${name}`}>{label}</label><input id={`p-${name}`} name={name} type={type} defaultValue={value ?? ''} className="field" /></div>
  )
  return (
    <form onSubmit={onSubmit} className="grid max-w-3xl gap-4 rounded-sm bg-white p-6 ring-1 ring-night/10 sm:grid-cols-2">
      <div className="sm:col-span-2">{f('name', 'Business name', biz.name)}</div>
      <div className="sm:col-span-2"><label className="label" htmlFor="p-description">Description</label><textarea id="p-description" name="description" rows={5} defaultValue={biz.description} className="field" /></div>
      {f('contact', 'Contact name', priv?.contact_name ?? '')}
      {f('email', 'Public email', biz.email, 'email')}
      {f('phone', 'Phone', biz.phone, 'tel')}
      {f('website', 'Website', biz.website, 'url')}
      {f('address', 'Street address', biz.address)}
      {f('city', 'City', biz.city)}
      {f('zip', 'ZIP code', biz.postal_code)}
      <div className="flex items-center gap-4 sm:col-span-2"><button className="btn-primary">Save profile</button>{msg && <span role="status" className="text-sm">{msg}</span>}</div>
    </form>
  )
}

const emptyListing = { id: '', kind: 'activity', title: '', summary: '', description: '', category_slug: '', destination_slug: '', price_from: '', price_to: '', price_unit: '', seasons: [] as Season[], setting: 'outdoor', family_friendly: false, pet_friendly: false, has_offer: false, offer_text: '', booking_url: '', status: 'draft' }

function Listings({ biz, sub }: { biz: Row; sub: Row | undefined }) {
  const [rows, setRows] = useState<Row[]>([])
  const [editing, setEditing] = useState<Row | null>(null)
  const [msg, setMsg] = useState('')
  const load = useCallback(async () => {
    const { data } = await supabase!.from('listings').select('*, listing_media(*), categories(slug), destinations(slug)').eq('business_id', biz.id).order('created_at')
    setRows(data ?? [])
  }, [biz.id])
  useEffect(() => { load() }, [load])
  const plan = getPlans().find((p) => p.tier === sub?.tier)
  const published = rows.filter((r) => r.status === 'published').length

  if (biz.status !== 'approved') return <p className="text-deep/80">You can add listings once ICEBOX approves your business.</p>
  if (editing) return <ListingForm biz={biz} row={editing} onDone={(m) => { setEditing(null); setMsg(m); load() }} />

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-deep/80">{published} published{plan?.maxListings != null ? ` of ${plan.maxListings} allowed on ${plan.name}` : plan ? ' (unlimited)' : ''}. {!sub && 'Choose a plan to publish.'}</p>
        <button className="btn-primary" onClick={() => setEditing({ ...emptyListing })}>Add a listing</button>
      </div>
      {msg && <p role="status" className="mt-4 rounded-sm bg-white px-4 py-3 ring-1 ring-night/10">{msg}</p>}
      <ul className="mt-6 divide-y divide-night/10 rounded-sm bg-white ring-1 ring-night/10">
        {rows.length === 0 && <li className="p-6 text-deep/70">No listings yet.</li>}
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-4 p-4">
            {r.listing_media?.[0] ? <img src={r.listing_media[0].url} alt="" className="h-14 w-20 object-cover" /> : <div className="h-14 w-20 bg-frost" />}
            <div className="flex-1"><p className="font-display text-2xl leading-none">{r.title}</p><p className="text-sm capitalize text-deep/60">{r.kind} · {r.status}</p></div>
            <button className="btn-outline py-1.5!" onClick={() => setEditing({ ...r, category_slug: r.categories?.slug ?? '', destination_slug: r.destinations?.slug ?? '' })}>Edit</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ListingForm({ biz, row, onDone }: { biz: Row; row: Row; onDone: (msg: string) => void }) {
  const [kind, setKind] = useState<ListingKind>(row.kind)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const onSubmit = async (e: FormEvent<HTMLFormElement>, status: string) => {
    e.preventDefault()
    const form = (e.target as HTMLElement).closest('form')!
    const fd = new FormData(form)
    const v = (k: string) => String(fd.get(k) ?? '').trim()
    const num = (k: string) => (v(k) ? Number(v(k)) : null)
    setBusy(true); setError('')
    const [{ data: cat }, { data: dest }] = await Promise.all([
      supabase!.from('categories').select('id').eq('slug', v('category')).maybeSingle(),
      supabase!.from('destinations').select('id, lat, lng').eq('slug', v('destination')).maybeSingle(),
    ])
    const payload = {
      business_id: biz.id, kind, title: v('title'), summary: v('summary'), description: v('description'),
      category_id: cat?.id ?? null, destination_id: dest?.id ?? null,
      lat: row.lat ?? dest?.lat ?? null, lng: row.lng ?? dest?.lng ?? null,
      price_from: num('price_from'), price_to: num('price_to'), price_unit: v('price_unit') || null,
      seasons: fd.getAll('seasons'), setting: v('setting'),
      family_friendly: fd.get('family') === 'on', pet_friendly: fd.get('pets') === 'on',
      has_offer: !!v('offer_text'), offer_text: v('offer_text') || null, booking_url: v('booking_url') || null,
      status,
    }
    const res = row.id
      ? await supabase!.from('listings').update(payload).eq('id', row.id).select('id').single()
      : await supabase!.from('listings').insert({ ...payload, slug: `${slugify(payload.title)}-${Math.random().toString(36).slice(2, 6)}` }).select('id').single()
    if (res.error) { setBusy(false); return setError(res.error.message) }
    const file = fd.get('photo') as File | null
    if (file && file.size) {
      const path = `${biz.id}/${res.data.id}/${Date.now()}-${file.name.replace(/[^a-z0-9.]+/gi, '-')}`
      const up = await supabase!.storage.from('media').upload(path, file, { contentType: file.type })
      if (up.error) { setBusy(false); return setError(`Listing saved, but the photo failed: ${up.error.message}`) }
      const { data: pub } = supabase!.storage.from('media').getPublicUrl(path)
      await supabase!.from('listing_media').insert({ listing_id: res.data.id, url: pub.publicUrl, alt: payload.title, sort_order: 0 })
    }
    setBusy(false)
    onDone(status === 'published' ? 'Listing published. It shows on ICEBOX once your plan is active.' : 'Draft saved.')
  }
  const cats = getCategories(kind)
  return (
    <form className="grid max-w-3xl gap-4 rounded-sm bg-white p-6 ring-1 ring-night/10 sm:grid-cols-2" onSubmit={(e) => onSubmit(e, row.status === 'published' ? 'published' : 'draft')}>
      <h2 className="font-display text-4xl sm:col-span-2">{row.id ? 'Edit listing' : 'New listing'}</h2>
      <div><label className="label" htmlFor="l-kind">Type</label>
        <select id="l-kind" className="field" value={kind} onChange={(e) => setKind(e.target.value as ListingKind)}>
          <option value="activity">Activity / adventure</option><option value="accommodation">Place to stay</option><option value="restaurant">Restaurant</option><option value="attraction">Attraction</option>
        </select></div>
      <div><label className="label" htmlFor="l-cat">Category</label>
        <select id="l-cat" name="category" className="field" defaultValue={row.category_slug} required>
          <option value="">Choose…</option>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="l-title">Title</label><input id="l-title" name="title" required maxLength={120} defaultValue={row.title} className="field" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="l-summary">One-line summary</label><input id="l-summary" name="summary" maxLength={160} defaultValue={row.summary} className="field" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="l-desc">Description</label><textarea id="l-desc" name="description" rows={5} defaultValue={row.description} className="field" /></div>
      <div><label className="label" htmlFor="l-dest">Location</label>
        <select id="l-dest" name="destination" className="field" defaultValue={row.destination_slug} required>
          <option value="">Choose…</option>{getDestinations().map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
        </select></div>
      <div><label className="label" htmlFor="l-setting">Indoor / outdoor</label>
        <select id="l-setting" name="setting" className="field" defaultValue={row.setting}><option value="outdoor">Outdoor</option><option value="indoor">Indoor</option><option value="both">Both</option></select></div>
      <div><label className="label" htmlFor="l-pf">Price from ($)</label><input id="l-pf" name="price_from" type="number" min="0" step="0.01" defaultValue={row.price_from ?? ''} className="field" /></div>
      <div><label className="label" htmlFor="l-pt">Price to ($, optional)</label><input id="l-pt" name="price_to" type="number" min="0" step="0.01" defaultValue={row.price_to ?? ''} className="field" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="l-pu">Price unit</label><input id="l-pu" name="price_unit" placeholder="per person, per night, per boat…" defaultValue={row.price_unit ?? ''} className="field" /></div>
      <fieldset className="sm:col-span-2"><legend className="label">Seasons</legend>
        <div className="flex flex-wrap gap-4">{(['winter', 'spring', 'summer', 'fall'] as Season[]).map((s) => (
          <label key={s} className="flex items-center gap-2 capitalize"><input type="checkbox" name="seasons" value={s} defaultChecked={row.seasons?.includes(s)} />{s}</label>
        ))}</div></fieldset>
      <label className="flex items-center gap-2"><input type="checkbox" name="family" defaultChecked={row.family_friendly} /> Family-friendly</label>
      <label className="flex items-center gap-2"><input type="checkbox" name="pets" defaultChecked={row.pet_friendly} /> Pet-friendly</label>
      <div className="sm:col-span-2"><label className="label" htmlFor="l-book">Booking link (your own booking page)</label><input id="l-book" name="booking_url" type="url" placeholder="https://" defaultValue={row.booking_url ?? ''} className="field" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="l-offer">Special offer (optional)</label><input id="l-offer" name="offer_text" placeholder="e.g. 10% off weekday rentals" defaultValue={row.offer_text ?? ''} className="field" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="l-photo">Photo (JPEG, PNG or WebP, up to 5 MB)</label><input id="l-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="block text-sm" />
        <p className="mt-1 text-xs text-deep/60">Use photos you took or have the rights to.</p></div>
      {error && <p role="alert" className="rounded-sm bg-red-50 px-4 py-3 text-sm text-red-800 sm:col-span-2">{error}</p>}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="button" className="btn-primary" disabled={busy} onClick={(e) => onSubmit(e as unknown as FormEvent<HTMLFormElement>, 'published')}>{busy ? 'Saving…' : 'Save & publish'}</button>
        <button type="button" className="btn-outline" disabled={busy} onClick={(e) => onSubmit(e as unknown as FormEvent<HTMLFormElement>, 'draft')}>Save as draft</button>
        <button type="button" className="px-4 text-sm font-semibold text-deep/70 underline" onClick={() => onDone('')}>Cancel</button>
      </div>
    </form>
  )
}

function Billing({ biz, sub }: { biz: Row; sub: Row | undefined }) {
  const [interval, setInterval] = useState<'month' | 'year'>(sub?.billing_interval ?? 'month')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [invoices, setInvoices] = useState<Row[]>([])
  useEffect(() => {
    supabase!.from('invoices').select('*').eq('business_id', biz.id).order('created_at', { ascending: false }).then(({ data }) => setInvoices(data ?? []))
  }, [biz.id])
  const returnUrl = `${window.location.origin}/dashboard`
  const choose = async (tier: string) => {
    setBusy(tier); setError('')
    try {
      const r = await callFunction<{ url?: string; updated?: boolean }>('create-checkout', { businessId: biz.id, tier, interval, returnUrl })
      if (r.url) window.location.href = r.url
      else window.location.reload()
    } catch (e) { setError((e as Error).message) } finally { setBusy('') }
  }
  const portal = async () => {
    setBusy('portal'); setError('')
    try {
      const r = await callFunction<{ url: string }>('billing-portal', { businessId: biz.id, returnUrl })
      window.location.href = r.url
    } catch (e) { setError((e as Error).message) } finally { setBusy('') }
  }
  if (biz.status !== 'approved') return <p className="text-deep/80">You can choose a plan once ICEBOX approves your business.</p>
  const hasStripe = !!sub?.stripe_subscription_id && sub.status !== 'canceled'
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex bg-white ring-1 ring-night/10" role="group" aria-label="Billing interval">
          {(['month', 'year'] as const).map((i) => (
            <button key={i} onClick={() => setInterval(i)} aria-pressed={interval === i} className={`px-4 py-2 text-sm font-bold uppercase tracking-[0.12em] ${interval === i ? 'bg-night text-white' : 'text-deep'}`}>{i === 'month' ? 'Monthly' : 'Yearly (2 months free)'}</button>
          ))}
        </div>
        {hasStripe && <button className="btn-outline" onClick={portal} disabled={!!busy}>{busy === 'portal' ? 'Opening…' : 'Manage billing & invoices'}</button>}
      </div>
      {error && <p role="alert" className="mt-4 rounded-sm bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {getPlans().map((p) => {
          const current = sub?.tier === p.tier && ['trial', 'active', 'canceling', 'past_due'].includes(sub.status)
          return (
            <div key={p.tier} className={`flex flex-col rounded-sm bg-white p-6 ring-1 ${current ? 'ring-2 ring-ember' : 'ring-night/10'}`}>
              <h3 className="font-display text-4xl leading-none">{p.name}</h3>
              <p className="mt-2 text-3xl font-bold">{money(interval === 'month' ? p.monthly : p.annual)}<span className="text-base font-normal text-deep/60">/{interval}</span></p>
              <ul className="mt-4 space-y-1 text-sm text-deep/80">{p.features.map(([k, v]) => <li key={k}>{k}: <b>{v}</b></li>)}</ul>
              <button className={`${current ? 'btn-outline' : 'btn-primary'} mt-6`} disabled={!!busy || (current && sub?.status !== 'trial' && sub?.billing_interval === interval)} onClick={() => choose(p.tier)}>
                {busy === p.tier ? 'Please wait…' : current ? (sub?.status === 'trial' ? 'Start paid plan' : sub?.billing_interval === interval ? 'Current plan' : `Switch to ${interval}ly`) : hasStripe ? `Switch to ${p.name}` : `Choose ${p.name}`}
              </button>
            </div>
          )
        })}
      </div>
      <p className="mt-4 text-sm text-deep/60">Secure payment by Stripe. Discount codes can be entered at checkout. ICEBOX never stores your card details.</p>
      <h3 className="mt-10 font-display text-3xl">Invoices</h3>
      <ul className="mt-3 divide-y divide-night/10 rounded-sm bg-white ring-1 ring-night/10">
        {invoices.length === 0 && <li className="p-4 text-deep/70">No invoices yet.</li>}
        {invoices.map((i) => (
          <li key={i.id} className="flex items-center justify-between gap-4 p-4 text-sm">
            <span>{new Date(i.created_at).toLocaleDateString()}</span><span>{money(Number(i.amount_paid))}</span><Badge s={i.status === 'payment_failed' ? 'past_due' : 'active'} />
            {i.hosted_invoice_url ? <a className="text-lake underline" href={i.hosted_invoice_url} target="_blank" rel="noopener noreferrer">View</a> : <span />}
          </li>
        ))}
      </ul>
    </div>
  )
}
