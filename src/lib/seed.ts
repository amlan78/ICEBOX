// Seed content for Phase 1 demo mode (used when Supabase env vars are not set).
// Destinations are real public places. Every business and listing below is a
// SAMPLE placeholder, flagged isSample, and must be replaced by real, verified
// businesses before launch.
import type { Business, Category, Destination, Listing } from './types'

export const destinations: Destination[] = [
  {
    id: 'd1', slug: 'international-falls', name: 'International Falls',
    summary: 'Gateway city on the Rainy River and the Canadian border.',
    description: 'International Falls sits on the Rainy River across from Fort Frances, Ontario, and is the main hub for trips to Rainy Lake and Voyageurs National Park. Expect long snowy winters, bright summer evenings and a base of lodging, dining and outfitters.',
    travelInfo: 'Reachable by US-53 and US-71. Falls International Airport serves the city. The border crossing to Fort Frances requires a passport or other approved document.',
    heroImage: 'winter-island', lat: 48.6011, lng: -93.4108, related: ['ranier', 'rainy-lake', 'littlefork'],
  },
  {
    id: 'd2', slug: 'rainy-lake', name: 'Rainy Lake',
    summary: 'A huge island-studded lake shared with Ontario.',
    description: 'Rainy Lake stretches along the border with hundreds of islands, rocky shorelines and long open-water reaches. It is a base for fishing, houseboating and boat tours in summer, and ice roads and ice fishing in winter.',
    travelInfo: 'Access points are east of International Falls via MN-11. Check ice conditions locally before any winter travel on the lake.',
    heroImage: 'rainy-lake', lat: 48.62, lng: -93.1, related: ['international-falls', 'ranier', 'voyageurs-national-park'],
  },
  {
    id: 'd3', slug: 'ranier', name: 'Ranier',
    summary: 'Small lakeside village where Rainy River meets Rainy Lake.',
    description: 'Ranier is a small village on the shore of Rainy Lake, just east of International Falls, known for its lakefront, marina access and quiet summer evenings.',
    travelInfo: 'A few minutes east of International Falls on MN-11.',
    heroImage: 'ranier', lat: 48.6122, lng: -93.3449, related: ['international-falls', 'rainy-lake'],
  },
  {
    id: 'd4', slug: 'voyageurs-national-park', name: 'Voyageurs National Park',
    summary: 'A water-based national park of lakes, islands and northern forest.',
    description: 'Voyageurs National Park is mostly water, with interconnected lakes, islands and forest. Visitors explore by boat, canoe and kayak in summer and by snowmobile, ski and snowshoe in winter, and the dark skies are good for stargazing and northern lights.',
    travelInfo: 'Visitor centers are at Rainy Lake, Kabetogama Lake and Ash River. Many sites are reachable only by water. Check the National Park Service site for current hours and conditions.',
    heroImage: 'aerial-islands', lat: 48.4836, lng: -92.8379, related: ['kabetogama', 'ash-river', 'rainy-lake', 'crane-lake'],
  },
  {
    id: 'd5', slug: 'kabetogama', name: 'Kabetogama',
    summary: 'Resort community on Kabetogama Lake inside the park boundary.',
    description: 'Kabetogama Lake is a popular entry to Voyageurs National Park with a cluster of resorts, cabins and boat access. Walleye fishing, boating and family lake vacations are the summer draw.',
    travelInfo: 'Off US-53 between Orr and International Falls.',
    heroImage: 'kabetogama', lat: 48.4378, lng: -93.0313, related: ['voyageurs-national-park', 'ash-river'],
  },
  {
    id: 'd6', slug: 'ash-river', name: 'Ash River',
    summary: 'Quiet trail and lake access on the park\'s southern edge.',
    description: 'Ash River offers access to Namakan and Kabetogama lakes, hiking trails and a slower pace. It suits paddlers, anglers and visitors who want a remote feel close to services.',
    travelInfo: 'Ash River Trail (County Road 129) east from US-53.',
    heroImage: 'ash-river', lat: 48.4325, lng: -92.8597, related: ['kabetogama', 'voyageurs-national-park', 'crane-lake'],
  },
  {
    id: 'd7', slug: 'crane-lake', name: 'Crane Lake',
    summary: 'End-of-the-road gateway to the border lakes.',
    description: 'Crane Lake sits at the southeast edge of Voyageurs and connects to the border lakes. It is a launch point for fishing, houseboat trips and paddling routes.',
    travelInfo: 'Via County Road 24 from Orr.',
    heroImage: 'crane-lake', lat: 48.2655, lng: -92.4899, related: ['ash-river', 'voyageurs-national-park'],
  },
  {
    id: 'd8', slug: 'littlefork', name: 'Littlefork',
    summary: 'Small town on the Littlefork River south of the Falls.',
    description: 'Littlefork is a small river town with a rural, community feel, easy access to river paddling, ATV and snowmobile trails, and local events.',
    travelInfo: 'On MN-65 / MN-217, south-west of International Falls.',
    heroImage: 'winter-trail', lat: 48.3955, lng: -93.5574, related: ['international-falls'],
  },
]

export const categories: Category[] = [
  // Winter
  ...['Snowmobiling', 'Dog Sledding', 'Skiing', 'Snowboarding', 'Ice Fishing', 'Snowshoeing', 'Ice Skating', 'Winter Guided Tours', 'Northern Lights']
    .map((n) => ({ slug: slugify(n), name: n, kind: 'activity' as const, group: 'Winter Activities' })),
  // Summer
  ...['Pontoon Rentals', 'Boat Rentals', 'Jet Skiing', 'Water Skiing', 'Wakeboarding', 'Tubing', 'Fishing Trips', 'Kayaking', 'Canoeing', 'Paddleboarding', 'Swimming & Beach']
    .map((n) => ({ slug: slugify(n), name: n, kind: 'activity' as const, group: 'Summer Activities' })),
  // Outdoor
  ...['ATV Rentals', 'Hiking', 'Mountain Biking', 'Horseback Riding', 'Wildlife Tours', 'Photography Tours', 'Scenic Boat Tours', 'Camping Experiences', 'Wilderness Excursions']
    .map((n) => ({ slug: slugify(n), name: n, kind: 'activity' as const, group: 'Outdoor Adventures' })),
  // Family
  ...['Mini Golf', 'Adventure Parks', 'Family Attractions', 'Wildlife Experiences', 'Recreation', 'Educational Tours']
    .map((n) => ({ slug: slugify(n), name: n, kind: 'activity' as const, group: 'Family Entertainment' })),
  // Stay
  ...['Resorts', 'Hotels', 'Motels', 'Private Cabins', 'Lakefront Properties', 'Vacation Rentals', 'Lodges', 'Glamping', 'Yurts', 'Treehouses', 'Houseboats', 'Campgrounds', 'RV Parks', 'Romantic Retreats', 'Family Properties']
    .map((n) => ({ slug: slugify(n), name: n, kind: 'accommodation' as const, group: 'Places to Stay' })),
  // Food
  ...['Restaurants', 'Cafes', 'Supper Clubs', 'Bars & Grills']
    .map((n) => ({ slug: slugify(n), name: n, kind: 'restaurant' as const, group: 'Restaurants' })),
  // Attractions
  ...['Parks & Nature', 'Museums & History', 'Scenic Spots']
    .map((n) => ({ slug: slugify(n), name: n, kind: 'attraction' as const, group: 'Attractions' })),
]

export const businessCategories = [
  'Adventure operator', 'Fishing guide', 'Hunting guide', 'Resort', 'Cabin owner', 'Hotel',
  'Restaurant', 'Boat rental company', 'Snowmobile rental company', 'Ski operator', 'Tour operator',
  'Transportation provider', 'Retail store', 'Event organizer', 'Entertainment provider',
]

export const businesses: Business[] = [
  { id: 'b1', slug: 'sample-north-shore-outfitters', name: 'Sample Lake Outfitters', category: 'Boat rental company', city: 'Ranier', description: 'Placeholder business for layout testing. Pontoon, boat and kayak rentals.', destinationSlugs: ['ranier', 'rainy-lake'], isSample: true },
  { id: 'b2', slug: 'sample-borderland-sled-tours', name: 'Sample Sled Dog Tours', category: 'Adventure operator', city: 'International Falls', description: 'Placeholder business for layout testing. Guided dog sled and snowshoe outings.', destinationSlugs: ['international-falls'], isSample: true },
  { id: 'b3', slug: 'sample-pine-point-resort', name: 'Sample Pine Point Resort', category: 'Resort', city: 'Kabetogama', description: 'Placeholder business for layout testing. Lakeside cabins with a dock and boat slips.', destinationSlugs: ['kabetogama', 'voyageurs-national-park'], isSample: true },
  { id: 'b4', slug: 'sample-walleye-guide-service', name: 'Sample Walleye Guide Service', category: 'Fishing guide', city: 'Crane Lake', description: 'Placeholder business for layout testing. Half and full day guided fishing.', destinationSlugs: ['crane-lake'], isSample: true },
  { id: 'b5', slug: 'sample-trailside-grill', name: 'Sample Trailside Grill', category: 'Restaurant', city: 'Littlefork', description: 'Placeholder business for layout testing. Burgers, fish fry and trail stop.', destinationSlugs: ['littlefork'], isSample: true },
  { id: 'b6', slug: 'sample-snow-trail-rentals', name: 'Sample Snow Trail Rentals', category: 'Snowmobile rental company', city: 'International Falls', description: 'Placeholder business for layout testing. Snowmobile and ATV rentals.', destinationSlugs: ['international-falls', 'littlefork'], isSample: true },
  { id: 'b7', slug: 'sample-houseboat-co', name: 'Sample Houseboat Co.', category: 'Resort', city: 'Crane Lake', description: 'Placeholder business for layout testing. Week-long houseboat stays.', destinationSlugs: ['crane-lake', 'voyageurs-national-park'], isSample: true },
  { id: 'b8', slug: 'sample-ash-river-lodge', name: 'Sample Ash River Lodge', category: 'Resort', city: 'Ash River', description: 'Placeholder business for layout testing. Lodge rooms and glamping tents.', destinationSlugs: ['ash-river'], isSample: true },
]

const L = (l: Omit<Listing, 'isSample' | 'ratingCount' | 'featured' | 'details'> & Partial<Pick<Listing, 'ratingCount' | 'featured' | 'details'>>): Listing => ({
  ratingCount: 0, featured: false, details: {}, isSample: true, ...l,
})

export const listings: Listing[] = [
  L({ id: 'l1', slug: 'sample-pontoon-half-day', kind: 'activity', title: 'Half-Day Pontoon Rental', summary: 'Cruise Rainy Lake on a 20 ft pontoon.', description: 'Sample listing. A 4-hour pontoon rental with life jackets and a lake map.', categorySlug: 'pontoon-rentals', destinationSlug: 'rainy-lake', businessSlug: 'sample-north-shore-outfitters', lat: 48.61, lng: -93.30, priceFrom: 225, priceUnit: 'per boat', seasons: ['summer'], setting: 'outdoor', familyFriendly: true, petFriendly: true, rating: 4.7, ratingCount: 12, featured: true, image: 'boat-wake', details: { Duration: '4 hours', Capacity: '10 people', 'Minimum age': 'All ages with adult' } }),
  L({ id: 'l2', slug: 'sample-kayak-rental', kind: 'activity', title: 'Kayak & Paddleboard Rental', summary: 'Single and tandem kayaks by the hour.', description: 'Sample listing. Hourly or daily rentals launched from the marina.', categorySlug: 'kayaking', destinationSlug: 'ranier', businessSlug: 'sample-north-shore-outfitters', lat: 48.612, lng: -93.345, priceFrom: 25, priceTo: 60, priceUnit: 'per hour', seasons: ['summer', 'fall'], setting: 'outdoor', familyFriendly: true, petFriendly: false, rating: 4.5, ratingCount: 8, image: 'lake-view', offer: '10% off weekday rentals', details: { Duration: '1+ hours', 'Minimum age': '8' } }),
  L({ id: 'l3', slug: 'sample-dog-sled-tour', kind: 'activity', title: 'Guided Dog Sled Tour', summary: 'Mush your own team through snowy forest.', description: 'Sample listing. A 2-hour guided dog sled outing with warm drinks after.', categorySlug: 'dog-sledding', destinationSlug: 'international-falls', businessSlug: 'sample-borderland-sled-tours', lat: 48.58, lng: -93.45, priceFrom: 189, priceUnit: 'per person', seasons: ['winter'], setting: 'outdoor', familyFriendly: true, petFriendly: false, rating: 4.9, ratingCount: 21, featured: true, image: 'dog-sled', details: { Duration: '2 hours', Capacity: '6 people', 'Minimum age': '6' } }),
  L({ id: 'l4', slug: 'sample-snowmobile-rental', kind: 'activity', title: 'Snowmobile Day Rental', summary: 'Ride groomed trails from town.', description: 'Sample listing. Full-day snowmobile rental with helmet and trail map.', categorySlug: 'snowmobiling', destinationSlug: 'international-falls', businessSlug: 'sample-snow-trail-rentals', lat: 48.60, lng: -93.40, priceFrom: 275, priceUnit: 'per sled', seasons: ['winter'], setting: 'outdoor', familyFriendly: false, petFriendly: false, rating: 4.6, ratingCount: 15, featured: true, image: 'snowmobile', details: { Duration: '8 hours', 'Minimum age': '16 to drive' } }),
  L({ id: 'l5', slug: 'sample-atv-rental', kind: 'activity', title: 'ATV Trail Rental', summary: 'Explore forest trails on an ATV.', description: 'Sample listing. Half or full day ATV rentals.', categorySlug: 'atv-rentals', destinationSlug: 'littlefork', businessSlug: 'sample-snow-trail-rentals', lat: 48.39, lng: -93.55, priceFrom: 150, priceUnit: 'per machine', seasons: ['summer', 'fall'], setting: 'outdoor', familyFriendly: false, petFriendly: false, rating: 4.3, ratingCount: 5, image: 'ash-river', details: { Duration: '4–8 hours', 'Minimum age': '16 to drive' } }),
  L({ id: 'l6', slug: 'sample-walleye-trip', kind: 'activity', title: 'Guided Walleye Fishing Trip', summary: 'Half-day trip with an experienced guide.', description: 'Sample listing. Boat, bait and tackle included. License required.', categorySlug: 'fishing-trips', destinationSlug: 'crane-lake', businessSlug: 'sample-walleye-guide-service', lat: 48.27, lng: -92.49, priceFrom: 350, priceUnit: 'per trip (2 anglers)', seasons: ['spring', 'summer', 'fall'], setting: 'outdoor', familyFriendly: true, petFriendly: false, rating: 4.8, ratingCount: 17, featured: true, image: 'boat-bay', details: { Duration: '4 hours', Capacity: '3 anglers' } }),
  L({ id: 'l7', slug: 'sample-ice-fishing-house', kind: 'activity', title: 'Heated Ice Fishing House', summary: 'Day rental of a heated fish house.', description: 'Sample listing. Holes pre-drilled, heater and rattle reels provided.', categorySlug: 'ice-fishing', destinationSlug: 'rainy-lake', businessSlug: 'sample-north-shore-outfitters', lat: 48.63, lng: -93.20, priceFrom: 120, priceUnit: 'per day', seasons: ['winter'], setting: 'indoor', familyFriendly: true, petFriendly: true, rating: 4.4, ratingCount: 9, image: 'winter-island', details: { Capacity: '4 people' } }),
  L({ id: 'l8', slug: 'sample-northern-lights-night', kind: 'activity', title: 'Northern Lights Night Out', summary: 'Dark-sky viewing with a local guide.', description: 'Sample listing. Evening outing to a dark-sky spot; aurora sightings are never guaranteed.', categorySlug: 'northern-lights', destinationSlug: 'voyageurs-national-park', businessSlug: 'sample-borderland-sled-tours', lat: 48.50, lng: -92.90, priceFrom: 75, priceUnit: 'per person', seasons: ['fall', 'winter'], setting: 'outdoor', familyFriendly: true, petFriendly: false, rating: 4.6, ratingCount: 6, image: 'hero-islands', details: { Duration: '3 hours' } }),
  L({ id: 'l9', slug: 'sample-lakeside-cabin', kind: 'accommodation', title: 'Lakeside Cabin #3', summary: '2-bedroom cabin with private dock.', description: 'Sample listing. Wood-panelled cabin steps from the water.', categorySlug: 'private-cabins', destinationSlug: 'kabetogama', businessSlug: 'sample-pine-point-resort', lat: 48.44, lng: -93.03, priceFrom: 189, priceTo: 249, priceUnit: 'per night', seasons: ['spring', 'summer', 'fall'], setting: 'indoor', familyFriendly: true, petFriendly: true, rating: 4.7, ratingCount: 30, featured: true, image: 'cabin', bookingUrl: 'https://example.com/booking', details: { Bedrooms: 2, Bathrooms: 1, 'Max guests': 6, Amenities: 'Dock, grill, Wi-Fi', 'Check-in': '4 PM', 'Check-out': '10 AM' } }),
  L({ id: 'l10', slug: 'sample-houseboat-week', kind: 'accommodation', title: '46 ft Houseboat', summary: 'Your floating cabin on the border lakes.', description: 'Sample listing. Sleeps 8, full galley, top-deck slide.', categorySlug: 'houseboats', destinationSlug: 'crane-lake', businessSlug: 'sample-houseboat-co', lat: 48.26, lng: -92.48, priceFrom: 2900, priceUnit: 'per week', seasons: ['summer'], setting: 'both', familyFriendly: true, petFriendly: true, rating: 4.8, ratingCount: 11, featured: true, image: 'houseboat', offer: 'Early-season discount', bookingUrl: 'https://example.com/booking', details: { Bedrooms: 3, Bathrooms: 1, 'Max guests': 8 } }),
  L({ id: 'l11', slug: 'sample-glamping-tent', kind: 'accommodation', title: 'Forest Glamping Tent', summary: 'Canvas tent with a real bed and wood stove.', description: 'Sample listing. Shared bathhouse nearby.', categorySlug: 'glamping', destinationSlug: 'ash-river', businessSlug: 'sample-ash-river-lodge', lat: 48.43, lng: -92.86, priceFrom: 139, priceUnit: 'per night', seasons: ['summer', 'fall'], setting: 'outdoor', familyFriendly: true, petFriendly: false, rating: 4.5, ratingCount: 7, image: 'kabetogama', bookingUrl: 'https://example.com/booking', details: { Bedrooms: 1, 'Max guests': 3 } }),
  L({ id: 'l12', slug: 'sample-lodge-room', kind: 'accommodation', title: 'Lodge Queen Room', summary: 'Cozy lodge room with lake view.', description: 'Sample listing. Breakfast available.', categorySlug: 'lodges', destinationSlug: 'ash-river', businessSlug: 'sample-ash-river-lodge', lat: 48.432, lng: -92.858, priceFrom: 119, priceUnit: 'per night', seasons: ['winter', 'spring', 'summer', 'fall'], setting: 'indoor', familyFriendly: true, petFriendly: false, rating: 4.2, ratingCount: 14, image: 'lodge', bookingUrl: 'https://example.com/booking', details: { Bedrooms: 1, Bathrooms: 1, 'Max guests': 2 } }),
  L({ id: 'l13', slug: 'sample-trailside-grill', kind: 'restaurant', title: 'Trailside Grill', summary: 'Burgers, walleye and a Friday fish fry.', description: 'Sample listing. Sled and ATV friendly parking.', categorySlug: 'bars-grills', destinationSlug: 'littlefork', businessSlug: 'sample-trailside-grill', lat: 48.396, lng: -93.557, priceFrom: 12, priceTo: 28, priceUnit: 'per entree', seasons: ['winter', 'spring', 'summer', 'fall'], setting: 'indoor', familyFriendly: true, petFriendly: false, rating: 4.4, ratingCount: 19, featured: true, image: 'ranier', details: { Cuisine: 'American' } }),
  L({ id: 'l14', slug: 'sample-lakeview-cafe', kind: 'restaurant', title: 'Lakeview Cafe', summary: 'Coffee, pastries and breakfast by the water.', description: 'Sample listing.', categorySlug: 'cafes', destinationSlug: 'ranier', lat: 48.613, lng: -93.343, priceFrom: 6, priceTo: 15, priceUnit: 'per item', seasons: ['spring', 'summer', 'fall'], setting: 'both', familyFriendly: true, petFriendly: true, rating: 4.6, ratingCount: 10, image: 'rainy-lake', details: { Cuisine: 'Cafe' } }),
  L({ id: 'l15', slug: 'sample-scenic-overlook', kind: 'attraction', title: 'Scenic Lake Overlook', summary: 'Short walk to a big view.', description: 'Sample listing. Placeholder attraction for layout testing.', categorySlug: 'scenic-spots', destinationSlug: 'voyageurs-national-park', lat: 48.48, lng: -92.84, seasons: ['spring', 'summer', 'fall'], setting: 'outdoor', familyFriendly: true, petFriendly: true, ratingCount: 0, image: 'aerial-islands', details: {} }),
  L({ id: 'l16', slug: 'sample-mini-golf', kind: 'activity', title: 'Northwoods Mini Golf', summary: '18 holes of family fun.', description: 'Sample listing.', categorySlug: 'mini-golf', destinationSlug: 'international-falls', lat: 48.60, lng: -93.41, priceFrom: 10, priceUnit: 'per person', seasons: ['summer'], setting: 'outdoor', familyFriendly: true, petFriendly: false, rating: 4.1, ratingCount: 4, image: 'crane-lake', details: { Duration: '45 min' } }),
]

export function slugify(s: string) {
  return s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
