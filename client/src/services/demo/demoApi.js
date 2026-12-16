/**
 * DEMO API · a stand-in backend that answers every endpoint in
 * src/config/api.config.js from src/demo-data, with simulated latency.
 * Live numbers (hero, traffic) follow the Live Stats spec: see statsEngine.js.
 */
import { API_CONFIG } from '../../config/api.config';
import * as demo from '../../demo-data';
import { readStorage, writeStorage } from '../../utils/storage';
import { pick, randomInt } from '../../utils/random';
import { getStats, heroPayload, homeDemoPayload, trafficPayload } from '../../demo-data/statsEngine';

const DAY_MS = 24 * 60 * 60 * 1000;

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const clone = (value) => JSON.parse(JSON.stringify(value));

let eventId = 0;
function makeEvent(market, at = Date.now()) {
  const resolved = market === 'all' || !market ? (Math.random() < demo.STATS_CONFIG.indiaShare ? 'india' : 'usa') : market;
  eventId += 1;
  return {
    id: `evt-${eventId}`,
    market: resolved,
    city: pick(demo.FEED_CITIES[resolved]),
    label: pick(demo.FEED_EVENTS),
    brand: pick(demo.FEED_BRANDS),
    at,
  };
}

/* ── Live stats: numbers come from the spec's engine, one answer for everyone ── */

/*
 * The activity feed is not part of the stats spec, so it stays a simple generator:
 * a few events arrive between polls, timestamped across the gap.
 */
function createFeeds() {
  const now = Date.now();
  const hero = (market) => {
    const other = market === 'usa' ? 'india' : 'usa';
    return {
      feed: [
        { ...makeEvent(market, now), label: 'Brand profile opened' },
        { ...makeEvent(other, now - 4000), label: 'Brand profile opened' },
      ],
      lastEvent: now,
    };
  };
  return {
    traffic: {
      events: Array.from({ length: 10 }, (_, index) => makeEvent('all', now - index * randomInt(4000, 9000))),
      lastTick: now,
    },
    hero: { usa: hero('usa'), india: hero('india') },
  };
}

function advanceTrafficFeed(state, now) {
  const elapsed = now - state.lastTick;
  const arrivals = Math.min(6, Math.floor(elapsed / 4000));
  if (arrivals === 0) return;
  const fresh = Array.from({ length: arrivals }, (_, index) => makeEvent('all', state.lastTick + ((index + 1) * elapsed) / arrivals));
  state.events = [...fresh.reverse(), ...state.events].slice(0, 24);
  state.lastTick = now;
}

function trafficSnapshot({ market = 'all' }) {
  const now = Date.now();
  advanceTrafficFeed(feeds.traffic, now);
  const payload = trafficPayload(getStats(now), market);
  const events = payload.market === 'all' ? feeds.traffic.events : feeds.traffic.events.filter((event) => event.market === payload.market);
  return { ...payload, feed: events.slice(0, 12) };
}

function heroStats({ market = 'usa' }) {
  const now = Date.now();
  const key = market === 'india' ? 'india' : 'usa';
  const state = feeds.hero[key];
  if (now - state.lastEvent >= 4500) {
    const eventMarket = Math.random() < 0.6 ? (key === 'usa' ? 'india' : 'usa') : key;
    state.feed = [makeEvent(eventMarket, now), ...state.feed].slice(0, 2);
    state.lastEvent = now;
  }
  return { ...heroPayload(getStats(now), key), feed: state.feed, preview: demo.HERO_PREVIEWS[key] };
}

/* ── Weekly vote (12 brands). The visitor's own vote is added on top, persisted locally ───────── */
const DEMO_VOTE_KEY = 'sot:demo-vote';

/** Monday 00:00 India time that starts the current voting week, as YYYY-MM-DD, and when it closes. */
function voteCycle(now = Date.now()) {
  const ist = new Date(now + 5.5 * 3600e3);
  const day = (ist.getUTCDay() + 6) % 7;
  const start = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() - day);
  return { cycle: new Date(start).toISOString().slice(0, 10), closesAt: new Date(start + 7 * DAY_MS - 5.5 * 3600e3).toISOString() };
}

function myDemoVote() {
  const stored = readStorage(DEMO_VOTE_KEY, null);
  return stored && stored.cycle === voteCycle().cycle ? stored.brandId : null;
}

function rankedVotes() {
  const mine = myDemoVote();
  return demo.VOTE_BRANDS.map((brand) => ({ ...brand, votes: brand.votes + (mine === brand.id ? 1 : 0), demo: true }))
    .sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name))
    .map((brand, index) => ({ ...brand, rank: index + 1 }));
}

function voteBoard() {
  const brands = rankedVotes();
  return { mode: 'demo', badge: demo.DEMO_BADGE, ...voteCycle(), totalVotes: brands.reduce((sum, brand) => sum + brand.votes, 0), brands };
}

function voteWinner() {
  const brand = demo.VOTE_BRANDS.find((item) => item.id === demo.VOTE_LAST_WINNER.id);
  return { ...brand, votes: demo.VOTE_LAST_WINNER.votes, demo: true };
}

/* ── State ─────────────────────────────────────────────────────────────── */
const feeds = createFeeds();
let brandProfile = clone(demo.BRAND_PROFILE);

const handlers = {
  appSettings: () => demo.SETTINGS,
  heroStats,
  trafficSnapshot,
  slots: () => demo.SLOTS,
  brands: () => {
    const now = Date.now();
    return demo.BRANDS.map(({ updatedDaysAgo, ...brand }) => ({
      ...brand,
      updatedAt: new Date(now - updatedDaysAgo * DAY_MS).toISOString(),
    }));
  },
  featured: () => ({ slides: demo.FEATURED_SLIDES, spots: demo.SPOTS_OF_THE_WEEK, comparison: demo.COMPARISON }),
  pricing: () => demo.PRODUCTS,
  quoteOptions: () => ({
    placements: demo.QUOTE_PLACEMENTS,
    durations: demo.DURATIONS,
    audiences: demo.AUDIENCES,
    extras: demo.EXTRAS,
    defaults: demo.QUOTE_DEFAULTS,
  }),
  faqs: () => demo.FAQS,
  brandProfile: () => brandProfile,
  waitlistOptions: () => ({ roles: demo.WAITLIST_ROLES, perks: demo.WAITLIST_PERKS }),

  // Forms: only used for local development without a backend. A production build refuses to fake these (see api.js).
  requestQuote: () => ({ ok: true, ref: 'SOT-Q-DEMO' }),
  joinWaitlist: () => ({ ok: true, ref: 'SOT-W-DEMO' }),
  submitBanner: () => ({ ok: true, ref: 'SOT-B-DEMO' }),
  bannerForEdit: () => ({
    ref: 'SOT-B-DEMO',
    status: 'Live',
    brandName: demo.BRAND_PROFILE.name,
    company: demo.BRAND_PROFILE.company,
    pitch: demo.BRAND_PROFILE.pitch,
    email: demo.BRAND_PROFILE.email,
    placement: 'Home middle banner',
    image: '',
    logo: '',
    pending: null,
  }),
  saveBannerEdit: () => ({ ok: true, message: 'Saved. Your changes go live after our team approves them (within 24 hours).' }),
  // Final build spec v2
  homeStats: ({ range = 7 }) => homeDemoPayload(getStats(Date.now()), range),
  bannerBoard: () => ({ mode: 'demo', badge: demo.DEMO_BADGE, liveSince: '', banners: [] }), // empty → the board shows the demo Founding Partners
  votesWeekly: () => {
    const board = voteBoard();
    return { mode: 'demo', badge: demo.DEMO_BADGE, closesAt: board.closesAt, totalVotes: board.totalVotes, top: board.brands.slice(0, 3) };
  },
  createEnquiry: () => ({ ok: true, ref: 'SOT-Q-DEMO' }),
  sendContact: () => ({ ok: true, ref: 'SOT-C-DEMO' }),
  liveBanners: () => [],
  spaceAvailability: () => demo.SPACES,
  voteBoard,
  voteWinner,
  sendVoteCode: () => ({ ok: true }),
  castVote: ({ brand_id: brandId }) => {
    if (myDemoVote()) throw new Error('You have already voted this week.');
    writeStorage(DEMO_VOTE_KEY, { cycle: voteCycle().cycle, brandId });
    return { yourVote: brandId, brands: rankedVotes() };
  },

  // The brand name and company name are LOCKED: the server ignores them. Only pitch and email can change.
  saveBrandProfile: ({ pitch, email }) => {
    brandProfile = { ...brandProfile, pitch, email };
    return brandProfile;
  },
  recordContactView: ({ brandId }) => ({ ok: true, brandId }),
};

export const demoApi = {
  async handle(name, params = {}) {
    const handler = handlers[name];
    if (!handler) throw new Error(`No demo data for endpoint "${name}". Add a handler in src/services/demo/demoApi.js.`);
    await wait(API_CONFIG.demoLatencyMs);
    return clone(handler(params));
  },
};