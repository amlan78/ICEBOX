import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { isDemoMode } from '../lib/supabase'

const YEAR = new Date().getFullYear()

const nav = [
  { to: '/explore', label: 'Explore' },
  { to: '/adventures', label: 'Adventures' },
  { to: '/stay', label: 'Places to Stay' },
  { to: '/events', label: 'Events' },
  { to: '/restaurants', label: 'Restaurants' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/deals', label: 'Deals & Packages' },
  { to: '/plan-my-trip', label: 'Plan My Trip' },
  { to: '/businesses', label: 'Local Businesses' },
  { to: '/map', label: 'Map' },
  { to: '/business-with-icebox', label: 'Business With ICEBOX' },
  { to: '/about', label: 'About ICEBOX' },
]
// Shorter set for the desktop bar; everything is in the mobile menu and footer.
const desktopNav = ['/explore', '/adventures', '/stay', '/restaurants', '/destinations', '/events', '/plan-my-trip']

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`flex items-center gap-2 font-display text-2xl font-bold tracking-tight ${light ? 'text-white' : 'text-night'}`}>
      <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-8 w-8" />
      ICEBOX
    </Link>
  )
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { session } = useAuth()
  const { pathname } = useLocation()
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }
  useEffect(() => window.scrollTo(0, 0), [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-2">Skip to content</a>
      {isDemoMode && (
        <div className="bg-amber-100 py-1.5 text-center text-xs text-amber-900">
          Preview mode: all businesses and listings shown are samples. Sign-up and registration need Supabase connected.
        </div>
      )}
      <header className="sticky top-0 z-40 border-b border-deep/10 bg-white/95 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {nav.filter((n) => desktopNav.includes(n.to)).map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${isActive ? 'bg-ice text-night' : 'text-deep/80 hover:text-night'}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/search" className="hidden rounded-full p-2 text-deep hover:bg-ice sm:block" aria-label="Search">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </Link>
            <Link to="/business-with-icebox" className="btn-primary hidden whitespace-nowrap py-2! xl:inline-flex">List your business</Link>
            {session ? (
              <Link to="/account" className="btn-outline whitespace-nowrap py-2!">My account</Link>
            ) : (
              <Link to="/login" className="btn-outline whitespace-nowrap py-2!">Log in</Link>
            )}
            <button className="rounded-lg p-2" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label="Menu">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">{open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
            </button>
          </div>
        </div>
        {open && (
          <nav id="mobile-nav" className="border-t border-deep/10 bg-white" aria-label="All sections">
            <div className="container-x grid gap-1 py-3 sm:grid-cols-2">
              <NavLink to="/" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-ice">Home</NavLink>
              <NavLink to="/search" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-ice">Search</NavLink>
              {nav.map((n) => (
                <NavLink key={n.to} to={n.to} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-ice">{n.label}</NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-night text-ice">
        <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-3 text-sm text-ice/70">Discover the North. Experience the Adventure.</p>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">Explore</h2>
            <ul className="space-y-2 text-sm text-ice/80">
              <li><Link to="/destinations">Destinations</Link></li>
              <li><Link to="/adventures">Adventures</Link></li>
              <li><Link to="/stay">Places to Stay</Link></li>
              <li><Link to="/restaurants">Restaurants</Link></li>
              <li><Link to="/map">Map</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">For businesses</h2>
            <ul className="space-y-2 text-sm text-ice/80">
              <li><Link to="/business-with-icebox">Plans & pricing</Link></li>
              <li><Link to="/business/register">Register your business</Link></li>
              <li><Link to="/businesses">Business directory</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">ICEBOX</h2>
            <ul className="space-y-2 text-sm text-ice/80">
              <li><Link to="/about">About ICEBOX</Link></li>
              <li>Contact: hello@example.com</li>
              <li><Link to="/privacy">Privacy policy</Link></li>
              <li><Link to="/terms">Terms of use</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-ice/60">© {YEAR} ICEBOX. Northern Minnesota.</div>
      </footer>
    </div>
  )
}
