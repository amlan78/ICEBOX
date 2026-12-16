import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom'

// Static previews (no server rewrites) build with VITE_HASH_ROUTER=1.
const Router = import.meta.env.VITE_HASH_ROUTER ? HashRouter : BrowserRouter
import Layout from './components/Layout'
import { AuthProvider } from './lib/auth'
import { Account, Login, Register } from './pages/Auth'
import BusinessRegister from './pages/BusinessRegister'
import { BusinessDirectory, BusinessProfile } from './pages/Businesses'
import BusinessWithIcebox from './pages/BusinessWithIcebox'
import { DestinationDetail, DestinationsIndex } from './pages/Destinations'
import About from './pages/About'
import Home from './pages/Home'
import MapPage from './pages/MapPage'
import ListingDetail from './pages/ListingDetail'
import { ComingSoon } from './pages/Misc'
import { Privacy, Terms } from './pages/Legal'
import Dashboard from './pages/Dashboard'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'
import SearchPage from './pages/SearchPage'

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="explore" element={<SearchPage title="Explore" intro="Everything to see, do, eat and stay across the border lakes country." />} />
            <Route path="adventures" element={<SearchPage kind="activity" title="Adventures" intro="Snowmobiling, dog sledding, fishing, paddling and more, through all four seasons." />} />
            <Route path="stay" element={<SearchPage kind="accommodation" title="Places to stay" intro="Resorts, cabins, lodges, houseboats, glamping and campgrounds." />} />
            <Route path="restaurants" element={<SearchPage kind="restaurant" title="Restaurants" intro="Supper clubs, cafes and trailside grills." />} />
            <Route path="destinations" element={<DestinationsIndex />} />
            <Route path="destinations/:slug" element={<DestinationDetail />} />
            <Route path="listing/:slug" element={<ListingDetail />} />
            <Route path="businesses" element={<BusinessDirectory />} />
            <Route path="businesses/:slug" element={<BusinessProfile />} />
            <Route path="business-with-icebox" element={<BusinessWithIcebox />} />
            <Route path="business/register" element={<BusinessRegister />} />
            <Route path="register" element={<Register />} />
            <Route path="login" element={<Login />} />
            <Route path="account" element={<Account />} />
            <Route path="events" element={<ComingSoon title="Events & festivals" phase="Phase 4" text="A central events calendar for festivals, tournaments and community events." />} />
            <Route path="deals" element={<ComingSoon title="Deals & packages" phase="Phase 4" text="Vacation packages that bundle lodging, adventures and dining from local partners." />} />
            <Route path="plan-my-trip" element={<ComingSoon title="Plan my trip" phase="Phase 4" text="An AI trip planner that builds itineraries from real ICEBOX listings only." />} />
            <Route path="map" element={<MapPage />} />
            <Route path="about" element={<About />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  )
}
