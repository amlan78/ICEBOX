import { Link } from 'react-router-dom'
import Photo from '../components/Photo'
import { usePageMeta } from '../lib/meta'

export default function About() {
  usePageMeta('About ICEBOX', 'ICEBOX connects visitors with the local businesses of Northern Minnesota.')
  return (
    <div>
      <div className="relative isolate">
        <div className="absolute inset-0 -z-10"><Photo k="boat-bay" className="h-full w-full" alt="Boat on a bay in Voyageurs National Park" eager /></div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night/75 to-transparent" />
        <div className="container-x py-24 text-white">
          <h1 className="max-w-2xl font-display text-6xl sm:text-7xl leading-[0.9]">Made for the North, by people who love it.</h1>
        </div>
      </div>
      <div className="container-x grid max-w-5xl gap-10 py-14 md:grid-cols-2">
        <section><h2 className="font-display text-4xl leading-none">For visitors</h2><p className="mt-3 text-deep/85">ICEBOX brings the destinations, adventures, places to stay and local businesses of Northern Minnesota into one place, so planning a trip in any season is simple.</p></section>
        <section><h2 className="font-display text-4xl leading-none">For local businesses</h2><p className="mt-3 text-deep/85">Outfitters, resorts, cabin owners, guides and restaurants get an affordable way to reach travelers, with every business reviewed before it is listed.</p></section>
        <section className="md:col-span-2"><h2 className="font-display text-4xl leading-none">For the region</h2><p className="mt-3 text-deep/85">We start with the border lakes country around International Falls, Rainy Lake and Voyageurs National Park, and will grow to Grand Rapids, Bemidji, Leech Lake, Duluth and the North Shore. Local representatives help businesses get started and keep ICEBOX rooted in each community.</p>
          <Link to="/business-with-icebox" className="btn-primary mt-6">List your business</Link></section>
      </div>
    </div>
  )
}
