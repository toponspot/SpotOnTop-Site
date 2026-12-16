/**
 * DEMO DATA · GET /featured
 * Sponsored carousel slides, one "Spot of the week" panel per slide, and the comparison list.
 * The spot panels READ the brand record in brands.js (name, city, views, clicks, enquiries),
 * so the carousel, the panel and the directory always show the same numbers.
 */
import { BRANDS } from './brands.js';

export const FEATURED_SLIDES = [
  {
    id: 'harlow-pine',
    brandId: 'harlow-pine',
    brand: 'Harlow & Pine',
    kind: 'image',
    contact: { name: 'Priya Ellison', role: 'Trade lead', email: 'trade@harlowpine.example', phone: '+1 0000 00142' },
    city: 'Portland, Oregon',
    pitch: 'Small-batch pantry staples from Oregon, now shipping to India.',
  },
  {
    id: 'kaveri-silk-house',
    brandId: 'kaveri-silk-house',
    brand: 'Kaveri Silk House',
    kind: 'silk',
    contact: { name: 'Meera Iyer', role: 'Export desk', email: 'export@kaverisilk.example', phone: '+91 98400 00087' },
    city: 'Chennai',
    pitch: 'Fourth-generation handloom silks, shipping to the USA this season.',
  },
  {
    id: 'veda-estates',
    brandId: 'veda-estates',
    brand: 'Veda Estates',
    kind: 'estate',
    contact: { name: 'Arjun Mehta', role: 'Sales director', email: 'visit@vedaestate.example', phone: '+91 98200 00141' },
    city: 'Mumbai',
    pitch: 'Sea-facing residences in South Mumbai. RERA No. DEMO-REG-0000.',
  },
];

/** Why each brand contacted Spot On Top (demo wording). */
const REASONS = {
  'harlow-pine': ['Wanted importers and gourmet retailers in India', 'Needed a premium, trusted placement', 'A low-cost way to test a banner'],
  'kaveri-silk-house': ['Wanted USA reach for the festive season', 'Needed proof of a real weaver story', 'Tried Instagram ads, wanted a trusted placement'],
  'veda-estates': ['Wanted serious buyers, not casual browsers', 'Needed a premium look for a RERA-listed project', 'Liked live proof of views and clicks'],
};

const SPOTS = FEATURED_SLIDES.map((slide) => {
  const brand = BRANDS.find((item) => item.id === slide.brandId);
  return {
    id: slide.id,
    initial: brand.initials.slice(0, 1),
    name: brand.name,
    meta: `${brand.city} · ${brand.category.toLowerCase()}`,
    blurb: `Chosen by our editors, not bought. ${brand.pitch}`,
    views: brand.views,
    clicks: brand.clicks,
    enquiries: brand.enquiries,
    reasons: REASONS[slide.id],
  };
});

export { SPOTS as SPOTS_OF_THE_WEEK };

export const COMPARISON = {
  typical: [
    'No view of who actually saw your banner',
    'Contact details printed once, stale for months',
    'An audience you have to guess at',
    'Prices only on request',
  ],
  spotOn: [
    'Live views and clicks on every banner',
    'Contacts you can change any time, live within 24 hours',
    'Founders, CEOs and buyers in India and the USA',
    'Prices shown upfront, in your currency',
  ],
};
