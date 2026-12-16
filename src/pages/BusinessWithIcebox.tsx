import { Link } from 'react-router-dom'
import { getPlans } from '../lib/data'
import { usePageMeta } from '../lib/meta'

export default function BusinessWithIcebox() {
  usePageMeta('Business with ICEBOX', 'List your Northern Minnesota business on ICEBOX. Plans from $19.99 a month.')
  return (
    <div className="container-x py-12">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-ember">For local businesses</p>
        <h1 className="mt-2 font-display text-6xl leading-none sm:text-5xl">Get found by visitors planning their trip north.</h1>
        <p className="mt-4 text-lg text-deep/80">Create a profile, list your activities or rooms, and send travelers to your booking page. ICEBOX reviews every business before it goes live.</p>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {getPlans().map((p) => (
          <div key={p.tier} className={`flex flex-col rounded-sm bg-white p-6 ring-1 ${p.tier === 'professional' ? 'ring-2 ring-ember' : 'ring-deep/10'}`}>
            {p.tier === 'professional' && <span className="mb-2 self-start rounded-sm bg-ember px-2.5 py-0.5 text-xs font-semibold text-white">Most popular</span>}
            <h2 className="font-display text-4xl leading-none">{p.name}</h2>
            <p className="mt-2"><span className="text-4xl font-bold">${p.monthly}</span><span className="text-deep/60">/month</span></p>
            <p className="text-sm text-deep/60">or ${p.annual} a year</p>
            <dl className="mt-6 space-y-2 text-sm">
              {p.features.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-deep/5 pb-2"><dt className="text-deep/70">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
            <Link to={`/business/register?plan=${p.tier}`} className={`${p.tier === 'professional' ? 'btn-primary' : 'btn-outline'} mt-6`}>Choose {p.name}</Link>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-deep/60">Pay yearly and get about two months free (Starter $199, Professional $499, Premium $999 a year). You choose and pay for a plan from your dashboard after ICEBOX approves your business. Founding businesses may be offered a free trial.</p>
    </div>
  )
}
