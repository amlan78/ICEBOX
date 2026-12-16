import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { supabase, isDemoMode } from '../lib/supabase'
import { usePageMeta } from '../lib/meta'
import { isStaffRole, useRoles } from '../lib/account'

function safeNext(p: URLSearchParams) {
  const n = p.get('next') ?? '/account'
  return n.startsWith('/') && !n.startsWith('//') ? n : '/account'
}

function DemoNote() {
  return isDemoMode ? <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">Preview mode: accounts need Supabase connected. The form is shown for review only.</p> : null
}

export function Register() {
  usePageMeta('Create an account')
  const [params] = useSearchParams()
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    if (!supabase) return setMsg('Preview mode: nothing was saved.')
    setBusy(true)
    setError('')
    const { data, error: err } = await supabase.auth.signUp({
      email: String(fd.get('email')),
      password: String(fd.get('password')),
      options: { data: { full_name: String(fd.get('name')) }, emailRedirectTo: `${window.location.origin}${safeNext(params)}` },
    })
    setBusy(false)
    if (err) return setError(err.message)
    if (data.session) navigate(safeNext(params))
    else setMsg('Check your email to confirm your account, then log in.')
  }

  return (
    <div className="container-x max-w-md py-16">
      <h1 className="font-display text-5xl leading-none">Create your account</h1>
      <p className="mt-2 text-sm text-deep/70">Save favorites and plan trips. Browsing never needs an account.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-sm bg-white p-6 ring-1 ring-deep/10">
        <DemoNote />
        <div><label className="label" htmlFor="r-name">Full name</label><input id="r-name" name="name" required className="field" autoComplete="name" /></div>
        <div><label className="label" htmlFor="r-email">Email</label><input id="r-email" name="email" type="email" required className="field" autoComplete="email" /></div>
        <div><label className="label" htmlFor="r-pw">Password</label><input id="r-pw" name="password" type="password" required minLength={8} className="field" autoComplete="new-password" />
          <p className="mt-1 text-xs text-deep/60">At least 8 characters.</p></div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {msg && <p role="status" className="text-sm text-pine">{msg}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="text-center text-sm">Already have one? <Link to={`/login?${params}`} className="text-lake underline">Log in</Link></p>
      </form>
      <p className="mt-4 text-center text-sm">Own a business? <Link to="/business-with-icebox" className="text-lake underline">See business plans</Link></p>
    </div>
  )
}

export function Login() {
  usePageMeta('Log in')
  const [params] = useSearchParams()
  const { session } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  if (session) return <Navigate to={safeNext(params)} replace />

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    if (!supabase) return setError('Preview mode: log in needs Supabase connected.')
    setBusy(true)
    const { error: err } = await supabase.auth.signInWithPassword({ email: String(fd.get('email')), password: String(fd.get('password')) })
    setBusy(false)
    if (err) setError(err.message)
    else navigate(safeNext(params))
  }

  return (
    <div className="container-x max-w-md py-16">
      <h1 className="font-display text-5xl leading-none">Log in</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-sm bg-white p-6 ring-1 ring-deep/10">
        <DemoNote />
        <div><label className="label" htmlFor="l-email">Email</label><input id="l-email" name="email" type="email" required className="field" autoComplete="email" /></div>
        <div><label className="label" htmlFor="l-pw">Password</label><input id="l-pw" name="password" type="password" required className="field" autoComplete="current-password" /></div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="text-center text-sm">New here? <Link to={`/register?${params}`} className="text-lake underline">Create an account</Link></p>
      </form>
    </div>
  )
}

export function Account() {
  usePageMeta('My account')
  const { session, loading, signOut } = useAuth()
  const roles = useRoles()
  if (loading) return <div className="container-x py-16">Loading…</div>
  if (!session) return <Navigate to="/login?next=/account" replace />
  return (
    <div className="container-x max-w-2xl py-16">
      <h1 className="font-display text-5xl leading-none">My account</h1>
      <p className="mt-2 text-deep/80">Signed in as {session.user.email}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-sm bg-white p-5 ring-1 ring-deep/10"><h2 className="font-semibold">Saved favorites</h2><p className="mt-1 text-sm text-deep/70">Coming with the next update.</p></div>
        <Link to="/dashboard" className="rounded-sm bg-white p-5 ring-1 ring-deep/10 hover:shadow-md"><h2 className="font-semibold">Business dashboard</h2><p className="mt-1 text-sm text-deep/70">Register a business, manage listings, plan and billing.</p></Link>
        {isStaffRole(roles) && <Link to="/admin" className="rounded-sm bg-night p-5 text-white hover:shadow-md"><h2 className="font-semibold">Admin portal</h2><p className="mt-1 text-sm text-white/70">Approvals, subscribers, revenue, users and plans.</p></Link>}
      </div>
      <button onClick={signOut} className="btn-outline mt-8">Sign out</button>
    </div>
  )
}
