import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { isStaffRole, money, useRoles } from '../lib/account'
import { useAuth } from '../lib/auth'
import { usePageMeta } from '../lib/meta'
import { isDemoMode, supabase } from '../lib/supabase'
import type { AppRole } from '../lib/types'
import { Badge } from './Dashboard'

type Row = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
const ALL_ROLES: AppRole[] = ['customer', 'business_owner', 'business_staff', 'local_rep', 'content_manager', 'admin']

export default function Admin() {
  usePageMeta('ICEBOX admin')
  const { session, loading } = useAuth()
  const roles = useRoles()
  const [tab, setTab] = useState<'overview' | 'businesses' | 'subscribers' | 'users' | 'plans'>('overview')
  const [data, setData] = useState<{ businesses: Row[]; subs: Row[]; plans: Row[]; profiles: Row[]; roles: Row[]; invoices: Row[] } | null>(null)

  const load = useCallback(async () => {
    if (!supabase) return
    const [b, s, p, pr, r, i] = await Promise.all([
      supabase.from('businesses').select('*, business_private(*), subscriptions(*)').order('created_at', { ascending: false }),
      supabase.from('subscriptions').select('*'),
      supabase.from('plans').select('*').order('sort_order'),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('user_roles').select('*'),
      supabase.from('invoices').select('*').order('created_at', { ascending: false }),
    ])
    setData({ businesses: b.data ?? [], subs: s.data ?? [], plans: p.data ?? [], profiles: pr.data ?? [], roles: r.data ?? [], invoices: i.data ?? [] })
  }, [])
  const staff = isStaffRole(roles)
  useEffect(() => { if (staff) load() }, [staff, load])

  if (isDemoMode) return <Wrap><p>Preview mode: the admin portal needs Supabase connected.</p></Wrap>
  if (loading || roles === null) return <Wrap><p>Loading…</p></Wrap>
  if (!session) return <Navigate to="/login?next=/admin" replace />
  if (!staff) return <Wrap><p>This area is for ICEBOX administrators.</p></Wrap>
  if (!data) return <Wrap><p>Loading platform data…</p></Wrap>
  const isAdmin = roles.includes('admin')

  return (
    <Wrap>
      <nav className="flex flex-wrap gap-1 border-b border-night/10" aria-label="Admin sections">
        {(['overview', 'businesses', 'subscribers', 'users', 'plans'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-current={tab === t}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-bold uppercase tracking-[0.12em] ${tab === t ? 'border-ember text-night' : 'border-transparent text-deep/60 hover:text-night'}`}>
            {t}{t === 'businesses' && data.businesses.some((b) => b.status === 'pending') ? ` (${data.businesses.filter((b) => b.status === 'pending').length})` : ''}
          </button>
        ))}
      </nav>
      <div className="mt-8">
        {tab === 'overview' && <Overview data={data} />}
        {tab === 'businesses' && <Businesses rows={data.businesses} isAdmin={isAdmin} reload={load} />}
        {tab === 'subscribers' && <Subscribers data={data} />}
        {tab === 'users' && <Users profiles={data.profiles} roles={data.roles} isAdmin={isAdmin} reload={load} />}
        {tab === 'plans' && <Plans plans={data.plans} isAdmin={isAdmin} reload={load} />}
      </div>
    </Wrap>
  )
}

function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-x py-12">
      <p className="eyebrow">ICEBOX HQ</p>
      <h1 className="font-display text-6xl leading-none">Admin portal</h1>
      <div className="mt-8">{children}</div>
    </div>
  )
}

const live = (s: Row) => ['active', 'canceling', 'past_due'].includes(s.status)

function revenue(subs: Row[], plans: Row[]) {
  const price = Object.fromEntries(plans.map((p) => [p.tier, p]))
  const mrr = subs.filter(live).reduce((sum, s) => sum + (s.billing_interval === 'year' ? Number(price[s.tier]?.annual_price ?? 0) / 12 : Number(price[s.tier]?.monthly_price ?? 0)), 0)
  return { mrr, arr: mrr * 12 }
}

function Overview({ data }: { data: Row }) {
  const { mrr, arr } = revenue(data.subs, data.plans)
  const byStatus = (s: string) => data.businesses.filter((b: Row) => b.status === s).length
  const stats: [string, string][] = [
    ['Registered businesses', String(data.businesses.length)],
    ['Awaiting approval', String(byStatus('pending'))],
    ['Paying subscribers', String(data.subs.filter(live).length)],
    ['Free trials', String(data.subs.filter((s: Row) => s.status === 'trial').length)],
    ['Monthly recurring revenue', money(mrr)],
    ['Annual recurring revenue', money(arr)],
    ['Cancellations', String(data.subs.filter((s: Row) => ['canceling', 'canceled'].includes(s.status)).length)],
    ['Failed payments', String(data.subs.filter((s: Row) => s.status === 'past_due').length)],
    ['Registered users', String(data.profiles.length)],
    ['Revenue collected', money(data.invoices.reduce((t: number, i: Row) => t + Number(i.amount_paid), 0))],
  ]
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {stats.map(([k, v]) => (
        <div key={k} className="rounded-sm bg-white p-5 ring-1 ring-night/10">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-deep/60">{k}</p>
          <p className="mt-2 font-display text-4xl leading-none">{v}</p>
        </div>
      ))}
    </div>
  )
}

function Businesses({ rows, isAdmin, reload }: { rows: Row[]; isAdmin: boolean; reload: () => void }) {
  const [filter, setFilter] = useState('')
  const [msg, setMsg] = useState('')
  const list = rows.filter((b) => !filter || b.status === filter)
  const setStatus = async (b: Row, status: string) => {
    const reason = status === 'approved' ? null : window.prompt?.(`Reason for "${status}" (shown to the business):`) ?? null
    const { error } = await supabase!.from('businesses').update({ status, status_reason: reason }).eq('id', b.id)
    setMsg(error ? error.message : `${b.name} is now ${status}.`)
    reload()
  }
  const grantTrial = async (b: Row, tier: string) => {
    const ends = new Date(Date.now() + 90 * 864e5).toISOString()
    const { error } = await supabase!.from('subscriptions').upsert({ business_id: b.id, tier, status: 'trial', trial_ends_at: ends, note: 'Founding member trial' })
    setMsg(error ? error.message : `${b.name} has a 90-day ${tier} trial.`)
    reload()
  }
  const handOver = async (b: Row) => {
    const email = window.prompt?.(`Hand "${b.name}" over to which owner? Enter the email they signed up to ICEBOX with:`)?.trim().toLowerCase()
    if (!email) return
    const { data: prof } = await supabase!.from('profiles').select('id').ilike('email', email.replace(/[%_\\]/g, (c) => '\\' + c)).maybeSingle()
    if (!prof) return setMsg(`No ICEBOX account uses ${email}. Ask them to sign up first, then try again.`)
    const old = b.owner_id
    const steps = [
      await supabase!.from('business_members').upsert({ business_id: b.id, user_id: prof.id, role: 'owner' }),
      await supabase!.from('user_roles').upsert({ user_id: prof.id, role: 'business_owner' }, { onConflict: 'user_id,role', ignoreDuplicates: true }),
      await supabase!.from('businesses').update({ owner_id: prof.id }).eq('id', b.id),
      ...(old && old !== prof.id ? [await supabase!.from('business_members').delete().eq('business_id', b.id).eq('user_id', old)] : []),
    ]
    const err = steps.find((r) => r.error)?.error
    setMsg(err ? err.message : `${b.name} now belongs to ${email}. They can manage it from their dashboard.`)
    reload()
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/business/register" className="btn-primary py-2!">Add a business</Link>
        <label className="label mb-0 ml-auto" htmlFor="bf">Show</label>
        <select id="bf" className="field max-w-xs" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option>{['pending', 'approved', 'rejected', 'suspended', 'deactivated'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {msg && <p role="status" className="mt-4 rounded-sm bg-white px-4 py-3 ring-1 ring-night/10">{msg}</p>}
      <ul className="mt-6 space-y-3">
        {list.length === 0 && <li className="text-deep/70">Nothing here.</li>}
        {list.map((b) => {
          const priv = Array.isArray(b.business_private) ? b.business_private[0] : b.business_private
          const sub = Array.isArray(b.subscriptions) ? b.subscriptions[0] : b.subscriptions
          return (
            <li key={b.id} className="rounded-sm bg-white p-5 ring-1 ring-night/10">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-display text-3xl leading-none">{b.name}</p>
                  <p className="mt-1 text-sm text-deep/70">{b.business_category} · {b.city || 'No city'} · applied {new Date(b.created_at).toLocaleDateString()} · wants {b.preferred_plan}</p>
                  <div className="mt-2 flex gap-2"><Badge s={b.status} />{sub && <Badge s={sub.status} />}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {b.status !== 'approved' && <button className="btn-primary py-1.5!" onClick={() => setStatus(b, 'approved')}>Approve</button>}
                  {b.status === 'pending' && <button className="btn-outline py-1.5!" onClick={() => setStatus(b, 'rejected')}>Reject</button>}
                  {b.status === 'approved' && <button className="btn-outline py-1.5!" onClick={() => setStatus(b, 'suspended')}>Suspend</button>}
                  {isAdmin && b.status === 'approved' && !sub && <button className="btn-outline py-1.5!" onClick={() => grantTrial(b, b.preferred_plan)}>Give 90-day trial</button>}
                  {isAdmin && <button className="btn-outline py-1.5!" onClick={() => handOver(b)}>Hand over to owner</button>}
                </div>
              </div>
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-semibold text-lake">Application details</summary>
                <dl className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  <div><dt className="inline font-semibold">Contact: </dt><dd className="inline">{priv?.contact_name}</dd></div>
                  <div><dt className="inline font-semibold">Email: </dt><dd className="inline">{b.email}</dd></div>
                  <div><dt className="inline font-semibold">Phone: </dt><dd className="inline">{b.phone}</dd></div>
                  <div><dt className="inline font-semibold">Website: </dt><dd className="inline">{b.website}</dd></div>
                  <div className="sm:col-span-2"><dt className="inline font-semibold">Verification: </dt><dd className="inline">{priv?.verification_info || 'None given'}</dd></div>
                  <div className="sm:col-span-2"><dt className="font-semibold">Description</dt><dd>{b.description}</dd></div>
                </dl>
              </details>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Subscribers({ data }: { data: Row }) {
  const names = Object.fromEntries(data.businesses.map((b: Row) => [b.id, b.name]))
  const { mrr } = revenue(data.subs, data.plans)
  const csv = useMemo(() => [['business', 'tier', 'status', 'interval', 'renews'], ...data.subs.map((s: Row) => [names[s.business_id], s.tier, s.status, s.billing_interval, s.current_period_end ?? s.trial_ends_at ?? ''])]
    .map((r) => r.map((c: unknown) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), [data, names])
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg">MRR <b>{money(mrr)}</b> from {data.subs.filter(live).length} paying businesses</p>
        <a className="btn-outline" download="icebox-subscribers.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}>Export CSV</a>
      </div>
      <div className="mt-6 overflow-x-auto rounded-sm bg-white ring-1 ring-night/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-frost text-xs uppercase tracking-[0.1em] text-deep/70"><tr><th className="p-3">Business</th><th className="p-3">Plan</th><th className="p-3">Status</th><th className="p-3">Billing</th><th className="p-3">Renews / trial ends</th></tr></thead>
          <tbody className="divide-y divide-night/10">
            {data.subs.length === 0 && <tr><td className="p-3 text-deep/70" colSpan={5}>No subscriptions yet.</td></tr>}
            {data.subs.map((s: Row) => (
              <tr key={s.business_id}><td className="p-3">{names[s.business_id]}</td><td className="p-3 capitalize">{s.tier}</td><td className="p-3"><Badge s={s.status} /></td><td className="p-3">{s.billing_interval}ly</td>
                <td className="p-3">{(s.current_period_end ?? s.trial_ends_at) ? new Date(s.current_period_end ?? s.trial_ends_at).toLocaleDateString() : ''}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Users({ profiles, roles, isAdmin, reload }: { profiles: Row[]; roles: Row[]; isAdmin: boolean; reload: () => void }) {
  const [msg, setMsg] = useState('')
  const toggle = async (userId: string, role: AppRole, has: boolean) => {
    const { error } = has
      ? await supabase!.from('user_roles').delete().eq('user_id', userId).eq('role', role)
      : await supabase!.from('user_roles').insert({ user_id: userId, role })
    setMsg(error ? error.message : 'Roles updated.')
    reload()
  }
  return (
    <div>
      {msg && <p role="status" className="mb-4 rounded-sm bg-white px-4 py-3 ring-1 ring-night/10">{msg}</p>}
      <div className="overflow-x-auto rounded-sm bg-white ring-1 ring-night/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-frost text-xs uppercase tracking-[0.1em] text-deep/70"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Joined</th><th className="p-3">Roles</th></tr></thead>
          <tbody className="divide-y divide-night/10">
            {profiles.map((p) => {
              const mine = roles.filter((r) => r.user_id === p.id).map((r) => r.role as AppRole)
              return (
                <tr key={p.id}><td className="p-3">{p.full_name}</td><td className="p-3">{p.email}</td><td className="p-3">{new Date(p.created_at).toLocaleDateString()}</td>
                  <td className="p-3"><div className="flex flex-wrap gap-1">{ALL_ROLES.map((r) => (
                    <button key={r} disabled={!isAdmin} onClick={() => toggle(p.id, r, mine.includes(r))}
                      className={`rounded-sm px-2 py-0.5 text-xs ${mine.includes(r) ? 'bg-night text-white' : 'bg-frost text-deep/50'} disabled:cursor-default`}>{r.replace('_', ' ')}</button>
                  ))}</div></td></tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Plans({ plans, isAdmin, reload }: { plans: Row[]; isAdmin: boolean; reload: () => void }) {
  const [msg, setMsg] = useState('')
  const save = async (tier: string, form: HTMLFormElement) => {
    const fd = new FormData(form)
    const max = String(fd.get('max_listings') ?? '').trim()
    const { error } = await supabase!.from('plans').update({
      monthly_price: Number(fd.get('monthly')), annual_price: Number(fd.get('annual')),
      max_listings: max === '' ? null : Number(max), is_active: fd.get('active') === 'on',
    }).eq('tier', tier)
    setMsg(error ? error.message : `${tier} saved. New checkouts use the new price; existing subscribers keep theirs until they change plans.`)
    reload()
  }
  return (
    <div>
      {msg && <p role="status" className="mb-4 rounded-sm bg-white px-4 py-3 ring-1 ring-night/10">{msg}</p>}
      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((p) => (
          <form key={p.tier} onSubmit={(e) => { e.preventDefault(); save(p.tier, e.currentTarget) }} className="space-y-3 rounded-sm bg-white p-6 ring-1 ring-night/10">
            <h3 className="font-display text-4xl leading-none">{p.name}</h3>
            <div><label className="label" htmlFor={`m-${p.tier}`}>Monthly price ($)</label><input id={`m-${p.tier}`} name="monthly" type="number" step="0.01" min="0" defaultValue={p.monthly_price} className="field" disabled={!isAdmin} /></div>
            <div><label className="label" htmlFor={`a-${p.tier}`}>Yearly price ($)</label><input id={`a-${p.tier}`} name="annual" type="number" step="0.01" min="0" defaultValue={p.annual_price} className="field" disabled={!isAdmin} /></div>
            <div><label className="label" htmlFor={`x-${p.tier}`}>Max published listings (blank = unlimited)</label><input id={`x-${p.tier}`} name="max_listings" type="number" min="0" defaultValue={p.max_listings ?? ''} className="field" disabled={!isAdmin} /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={p.is_active} disabled={!isAdmin} /> Offered to new businesses</label>
            {isAdmin && <button className="btn-primary">Save {p.name}</button>}
          </form>
        ))}
      </div>
    </div>
  )
}
