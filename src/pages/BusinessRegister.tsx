import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { isStaffRole, useRoles } from '../lib/account'
import { getDestination, getDestinations } from '../lib/data'
import { getPlans } from '../lib/data'
import { businessCategories, slugify } from '../lib/seed'
import { supabase, isDemoMode } from '../lib/supabase'
import { usePageMeta } from '../lib/meta'
import type { PlanTier } from '../lib/types'

export default function BusinessRegister() {
  usePageMeta('Register your business', 'Apply to list your business on ICEBOX.')
  const { session, loading } = useAuth()
  const roles = useRoles()
  const staff = isStaffRole(roles)
  const isAdmin = !!roles?.includes('admin')
  const [params] = useSearchParams()
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')
  const [areas, setAreas] = useState<string[]>([])
  const initialPlan = (params.get('plan') as PlanTier) || 'starter'

  if (!isDemoMode && !loading && !session) {
    return (
      <div className="container-x max-w-xl py-16 text-center">
        <h1 className="font-display text-5xl leading-none">Register your business</h1>
        <p className="mt-3 text-deep/80">First create a free ICEBOX account (or log in). You'll come straight back here to add your business details.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/register?next=/business/register" className="btn-primary">Create account</Link>
          <Link to="/login?next=/business/register" className="btn-outline">Log in</Link>
        </div>
      </div>
    )
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const v = (k: string) => String(fd.get(k) ?? '').trim()
    if (!fd.get('terms')) return setError('Please accept the terms to continue.')
    if (isDemoMode || !supabase || !session) {
      setStatus('done')
      return
    }
    setStatus('saving')
    setError('')
    const name = v('name')
    const { data: biz, error: err1 } = await supabase.from('businesses').insert({
      owner_id: session.user.id,
      slug: `${slugify(name)}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      business_category: v('category'),
      email: v('email'),
      phone: v('phone') || null,
      address: v('address') || null,
      city: v('city') || null,
      postal_code: v('zip') || null,
      website: v('website') || null,
      description: v('description'),
      preferred_plan: v('plan'),
      terms_accepted_at: new Date().toISOString(),
      status: 'pending',
      service_destination_ids: areas.map((a) => getDestination(a)?.id).filter((id): id is string => !!id && id.length > 10),
    }).select('id').single()
    const err = err1 ?? (biz ? (await supabase.from('business_private').insert({
      business_id: biz.id,
      contact_name: v('contact'),
      verification_info: v('verification') || null,
    })).error : null)
    if (err) {
      setStatus('error')
      setError(err.message)
      return
    }
    // Added by ICEBOX staff: approve right away and start a free 90-day trial so listings can go live.
    if (staff && biz) {
      const e2 = (await supabase.from('businesses').update({ status: 'approved', status_reason: null }).eq('id', biz.id)).error
      const e3 = isAdmin ? (await supabase.from('subscriptions').upsert({
        business_id: biz.id, tier: v('plan'), status: 'trial',
        trial_ends_at: new Date(Date.now() + 90 * 864e5).toISOString(), note: 'Added by ICEBOX admin',
      })).error : null
      if (e2 || e3) {
        setStatus('error')
        setError(`Business saved, but: ${(e2 ?? e3)!.message}`)
        return
      }
    }
    setStatus('done')
  }

  if (status === 'done') {
    return (
      <div className="container-x max-w-xl py-16 text-center">
        <h1 className="font-display text-5xl leading-none">{staff ? 'Business added.' : 'Thanks, your application is in.'}</h1>
        <p className="mt-3 text-deep/80">
          {staff ? 'It is approved and has a free 90-day trial. Add its listings and photos from your dashboard, then hand it over to the owner from the admin page when they have an account.' : isDemoMode ? 'Preview mode: nothing was saved. Connect Supabase to store registrations.' : 'Your business is pending verification. We\'ll email you when an ICEBOX administrator approves it, and then it goes live in search.'}
        </p>
        <Link to={isDemoMode ? '/' : '/dashboard'} className="btn-outline mt-6">{isDemoMode ? 'Back to home' : 'Go to your dashboard'}</Link>
      </div>
    )
  }

  return (
    <div className="container-x max-w-3xl py-12">
      <h1 className="font-display text-6xl leading-none">{staff ? 'Add a business' : 'Register your business'}</h1>
      <p className="mt-2 text-deep/80">{staff ? "You're adding this as ICEBOX staff. It's approved right away with a free 90-day trial on the plan you pick, and you can hand it over to the owner later." : "Tell us about your business. Every application is reviewed before it's listed publicly."}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-8">
        <fieldset className="grid gap-4 rounded-sm bg-white p-6 ring-1 ring-deep/10 sm:grid-cols-2">
          <legend className="px-1 font-display text-2xl leading-none">Business</legend>
          <div className="sm:col-span-2"><label className="label" htmlFor="name">Business name *</label><input id="name" name="name" required maxLength={120} className="field" /></div>
          <div><label className="label" htmlFor="category">Business category *</label>
            <select id="category" name="category" required className="field" defaultValue="">
              <option value="" disabled>Choose…</option>{businessCategories.map((c) => <option key={c}>{c}</option>)}
            </select></div>
          <div><label className="label" htmlFor="website">Website</label><input id="website" name="website" type="url" placeholder="https://" className="field" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="description">Description *</label><textarea id="description" name="description" required rows={4} maxLength={2000} className="field" /></div>
        </fieldset>

        <fieldset className="grid gap-4 rounded-sm bg-white p-6 ring-1 ring-deep/10 sm:grid-cols-2">
          <legend className="px-1 font-display text-2xl leading-none">Contact</legend>
          <div><label className="label" htmlFor="contact">Owner / contact name *</label><input id="contact" name="contact" required className="field" autoComplete="name" /></div>
          <div><label className="label" htmlFor="email">Email *</label><input id="email" name="email" type="email" required className="field" autoComplete="email" defaultValue={session?.user.email ?? ''} /></div>
          <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" className="field" autoComplete="tel" /></div>
          <div><label className="label" htmlFor="address">Street address</label><input id="address" name="address" className="field" autoComplete="street-address" /></div>
          <div><label className="label" htmlFor="city">City</label><input id="city" name="city" className="field" autoComplete="address-level2" /></div>
          <div><label className="label" htmlFor="zip">ZIP code</label><input id="zip" name="zip" inputMode="numeric" pattern="[0-9]{5}" className="field" autoComplete="postal-code" /></div>
        </fieldset>

        <fieldset className="rounded-sm bg-white p-6 ring-1 ring-deep/10">
          <legend className="px-1 font-display text-2xl leading-none">Service areas</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {getDestinations().map((d) => (
              <label key={d.slug} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={areas.includes(d.slug)} onChange={(e) => setAreas(e.target.checked ? [...areas, d.slug] : areas.filter((a) => a !== d.slug))} />
                {d.name}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="grid gap-4 rounded-sm bg-white p-6 ring-1 ring-deep/10">
          <legend className="px-1 font-display text-2xl leading-none">Verification & plan</legend>
          <div><label className="label" htmlFor="verification">Business registration or license info</label>
            <input id="verification" name="verification" className="field" placeholder="e.g. Minnesota Secretary of State file number" />
            <p className="mt-1 text-xs text-deep/60">Only ICEBOX administrators see this. Photos and logo can be added from your dashboard after approval.</p></div>
          <div><span className="label">Preferred plan *</span>
            <div className="grid gap-2 sm:grid-cols-3">
              {getPlans().map((p) => (
                <label key={p.tier} className="flex cursor-pointer items-center gap-2 rounded-xl border border-deep/15 p-3 text-sm has-[:checked]:border-ember has-[:checked]:bg-ember/5">
                  <input type="radio" name="plan" value={p.tier} defaultChecked={p.tier === initialPlan} required />
                  <span><span className="font-semibold">{p.name}</span><br /><span className="text-deep/60">${p.monthly}/mo</span></span>
                </label>
              ))}
            </div></div>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="terms" className="mt-1" /> I agree to the <Link to="/terms" className="text-lake underline">ICEBOX terms</Link> and <Link to="/privacy" className="text-lake underline">privacy policy</Link>.</label>
        </fieldset>

        {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <button className="btn-primary" disabled={status === 'saving'}>{status === 'saving' ? 'Submitting…' : 'Submit for review'}</button>
      </form>
    </div>
  )
}
