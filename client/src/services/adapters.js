/**
 * ════════════════════════════════════════════════════════════════════════
 *  RESPONSE ADAPTERS · map your API's shapes to what the UI expects
 * ════════════════════════════════════════════════════════════════════════
 *  Each function receives the raw JSON from a real endpoint and returns the
 *  shape documented in the matching src/demo-data file. The defaults pass
 *  data through unchanged, which works when your backend already returns
 *  that shape. If it does not, change only the adapter, never a component.
 *
 *  Adapters run on real responses only. Demo data is already in UI shape.
 *  `requestAdapters` do the reverse for outgoing payloads.
 */

import { API_CONFIG } from '../config/api.config';

const passThrough = (raw) => raw;

/** The backend returns image paths like /uploads/ab12.png; make them point at the backend host. */
const abs = (path) => (path && path.startsWith('/') ? `${API_CONFIG.baseUrl}${path}` : path || '');

const voteBrand = (b) => ({
  id: b.id,
  name: b.name,
  hook: b.hook ?? '',
  category: b.category ?? '',
  city: b.city ?? '',
  votes: b.votes ?? 0,
  rank: b.rank,
  demo: Boolean(b.is_demo),
});

/** Unwraps common envelopes such as { data: [...] } or { results: [...] }. */
export function unwrap(raw) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    if ('data' in raw && Object.keys(raw).length <= 3) return raw.data;
    if ('results' in raw) return raw.results;
  }
  return raw;
}

/**
 * Helper for Meta Graph API insights envelopes:
 *   { data: [{ name: 'page_impressions', values: [{ value: 123, end_time: '…' }] }] }
 * becomes { page_impressions: 123 } using each metric's latest value.
 * Metric names vary by API version; check Meta's current documentation.
 */
export function fromGraphInsights(raw) {
  const metrics = {};
  for (const metric of raw?.data ?? []) {
    const values = metric.values ?? [];
    const latest = values[values.length - 1]?.value;
    metrics[metric.name] = typeof latest === 'object' && latest !== null ? latest : Number(latest ?? 0);
  }
  return metrics;
}

export const adapters = {
  appSettings: passThrough,
  heroStats: passThrough,
  trafficSnapshot: passThrough,
  slots: unwrap,
  brands: unwrap,
  featured: passThrough,
  pricing: unwrap,
  quoteOptions: passThrough,
  faqs: unwrap,
  brandProfile: passThrough,
  waitlistOptions: passThrough,
  saveBrandProfile: passThrough,
  joinWaitlist: passThrough,
  recordContactView: passThrough,

  // Spot On Top backend (see /server). Reshape snake_case → the UI's camelCase.
  requestQuote: passThrough,
  submitBanner: passThrough,
  saveBannerEdit: passThrough,
  sendVoteCode: passThrough,
  bannerForEdit: (raw) => ({
    ref: raw.ref,
    status: raw.status,
    brandName: raw.brand_name,
    company: raw.company,
    pitch: raw.pitch,
    email: raw.email,
    placement: raw.placement,
    image: abs(raw.image),
    logo: abs(raw.logo),
    pending: raw.pending ?? null,
  }),
  liveBanners: (raw) =>
    (raw?.banners ?? []).map((b) => ({
      ref: b.ref,
      brandName: b.brand_name,
      pitch: b.pitch,
      website: b.website,
      placement: b.placement,
      accent: b.accent,
      logo: abs(b.logo),
      image: abs(b.image),
      demo: Boolean(b.demo),
    })),
  bannerBoard: (raw) => ({
    mode: raw?.mode === 'live' ? 'live' : 'demo',
    badge: 'Sample data · demo',
    liveSince: raw?.live_since || '',
    banners: (raw?.banners ?? []).map((b) => ({
      id: b.id,
      ref: b.ref,
      brandName: b.brand_name,
      pitch: b.pitch,
      website: b.website,
      placement: b.placement,
      placementName: b.placement_name,
      accent: b.accent,
      logo: abs(b.logo),
      image: abs(b.image),
      demo: Boolean(b.demo),
      status: b.status,
      startDate: b.start_date,
      endDate: b.end_date,
      foundingPartner: Boolean(b.founding_partner),
      catalog: b.catalog?.code || '',
      viewsToday: b.views_today,
      clicksToday: b.clicks_today,
      views: b.views,
      clicks: b.clicks,
    })),
  }),
  homeStats: (raw) => ({ ...raw, mode: raw?.mode === 'live' ? 'live' : 'demo', badge: 'Sample data · demo' }),
  votesWeekly: (raw) => ({
    mode: raw.demo ? 'demo' : 'live',
    badge: 'Sample data · demo',
    closesAt: raw.closes_at,
    totalVotes: raw.total_votes ?? 0,
    top: (raw.top ?? []).map(voteBrand),
  }),
  createEnquiry: passThrough,
  sendContact: passThrough,
  spaceAvailability: (raw) => ({
    mode: raw?.demo ? 'demo' : 'live',
    badge: 'Sample data · demo',
    placements: raw?.placements ?? [],
  }),
  voteBoard: (raw) => ({
    mode: raw.demo ? 'demo' : 'live',
    badge: 'Sample data · demo',
    cycle: raw.cycle,
    closesAt: raw.closes_at,
    totalVotes: raw.total_votes ?? 0,
    brands: (raw.brands ?? []).map(voteBrand),
  }),
  voteWinner: (raw) => (raw?.winner ? { ...voteBrand(raw.winner), votes: raw.votes } : null),
  castVote: (raw) => ({ yourVote: raw.your_vote, brands: (raw.brands ?? []).map(voteBrand) }),

  /*
   * Example: if /stats/hero were a proxy returning raw Meta insights, map it here.
   *
   * heroStats: (raw) => {
   *   const m = fromGraphInsights(raw);
   *   return {
   *     peopleNow: m.page_impressions_unique ?? 0,
   *     visitsToday: m.page_impressions ?? 0,
   *     contactClicks: m.page_total_actions ?? 0,
   *     clickRate: m.page_impressions ? (m.page_total_actions ?? 0) / m.page_impressions : 0,
   *     feed: [],
   *   };
   * },
   */
};

/** Outgoing payload mappers, keyed like `adapters`. Missing = send as-is. */
export const requestAdapters = {
  // requestQuote: (payload) => ({ ...payload, source: 'website' }),
};
