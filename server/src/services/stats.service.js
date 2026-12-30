/*
 * Tracking and the one source of numbers (final build spec section 12).
 *   POST /api/track  → raw events (visit, impression, click, contact_click), bots and team traffic flagged.
 *   daily_stats / daily_breakdown are rebuilt from the events: today every 30 seconds at most (live counters),
 *   and yesterday is finalised at 00:05 IST. Home, the banner board and the admin Numbers screen read only these.
 */
const Stats = require('../models/stats.model');
const Catalog = require('../models/catalog.model');
const Settings = require('../models/settings.model');
const { istDay, addDays } = require('../utils/ist');

// feature_click = a click on a "Coming soon" card; view_id holds the feature's name. Stored only, never part of the public totals.
const TYPES = ['visit', 'impression', 'click', 'contact_click', 'feature_click'];
const SOURCES = ['google', 'meta', 'instagram', 'linkedin', 'direct', 'other'];
const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp|curl|wget|python|axios|node-fetch|go-http|java\/|phantom|selenium|puppeteer|playwright/i;
const ID_RE = /^[A-Za-z0-9_-]{6,40}$/;

const short = (v, n) => String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, n);

/** Google / Meta / Instagram / LinkedIn / Direct / other, from utm_source (or the referrer when there is no tag). */
function sourceOf(utmSource, referrer) {
  const s = short(utmSource, 40);
  if (s) {
    if (['facebook', 'fb', 'meta'].includes(s)) return 'meta';
    if (['ig', 'instagram'].includes(s)) return 'instagram';
    return SOURCES.includes(s) ? s : 'other';
  }
  const r = String(referrer || '').toLowerCase();
  if (!r) return 'direct';
  if (r.includes('google.')) return 'google';
  if (r.includes('instagram.')) return 'instagram';
  if (r.includes('facebook.') || r.includes('fb.')) return 'meta';
  if (r.includes('linkedin.')) return 'linkedin';
  return 'other';
}

const deviceOf = (ua) => (/ipad|tablet/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop');

/** Country: a CDN header when the server sits behind one, else the browser's hint (from its time zone). */
function countryOf(req, hint) {
  const h = req.headers['cf-ipcountry'] || req.headers['x-vercel-ip-country'] || req.headers['x-country-code'] || hint;
  return /^[A-Za-z]{2}$/.test(String(h || '')) ? String(h).toUpperCase() : '';
}

const officeIps = () => (process.env.OFFICE_IPS || '').split(',').map((s) => s.trim()).filter(Boolean);

/**
 * Saves one batch from the browser. Rules:
 *  - visit: once per session per IST day; impression: once per banner per session per page view;
 *    click / contact click: at most one per banner per session per 10 seconds;
 *  - bots: known bot user agents, automated browsers, or more than 120 events a minute from one session;
 *  - team traffic: the browser carries the /internal-on flag, or the IP is in OFFICE_IPS.
 * Returns how many events were stored.
 */
function track(req, body) {
  const b = body && typeof body === 'object' ? body : {};
  const session = String(b.session_id || ''), visitor = String(b.visitor_id || '');
  if (!ID_RE.test(session) || !ID_RE.test(visitor)) return 0;
  const list = Array.isArray(b.events) ? b.events.slice(0, 50) : [];
  const ua = String(req.headers['user-agent'] || '');
  const t = Date.now(), ts = new Date(t).toISOString(), day = istDay(t);
  let isBot = BOT_UA.test(ua) || b.webdriver === true || !ua ? 1 : 0;
  if (!isBot && Stats.countSince(session, new Date(t - 60e3).toISOString()) + list.length > 120) { isBot = 1; Stats.markSessionBot(session); }
  const isInternal = b.internal === true || officeIps().includes(req.ip) ? 1 : 0;
  const meta = {
    ts, day, session_id: session, visitor_id: visitor, source: sourceOf(b.utm_source, b.referrer), medium: short(b.utm_medium, 30),
    campaign: short(b.utm_campaign, 80), country: countryOf(req, b.country), device: deviceOf(ua), is_bot: isBot, is_internal: isInternal,
  };
  let stored = 0;
  for (const e of list) {
    const type = TYPES.includes(e && e.type) ? e.type : null; if (!type) continue;
    const banner = type === 'visit' || type === 'feature_click' ? null : (Number.isInteger(+e.banner_id) && +e.banner_id > 0 ? +e.banner_id : null);
    const view = String(e.view_id || '').slice(0, 40);
    if (type === 'visit' && Stats.hasVisit(session, day)) continue;
    if (type === 'impression' && (!banner || !view || Stats.hasImpression(session, banner, view))) continue;
    if (type === 'click' && !banner) continue;
    if (type === 'click' || type === 'contact_click') {
      const last = Stats.lastOfType(type, session, banner);
      if (last && t - Date.parse(last) < 10e3) continue;
    }
    Stats.insertEvent({ ...meta, type, banner_id: banner, view_id: view });
    stored += 1;
  }
  return stored;
}

/* ── Totals ─────────────────────────────────────────────────────────── */
let lastRefresh = 0;
/** Rebuilds today's totals, at most every 30 seconds. */
function refreshToday(force = false) {
  if (!force && Date.now() - lastRefresh < 30e3) return;
  lastRefresh = Date.now();
  Stats.refreshDay(istDay());
}

const pct = (rows) => {
  const total = rows.reduce((n, r) => n + r.visits, 0) || 1;
  return rows.map((r) => ({ ...r, pct: Math.round((r.visits / total) * 100) }));
};

/** Everything the Home page needs, in ONE object, so hero, banner board and graphs always agree (spec block 2 and 4). */
function homePayload(rangeDays = 7, { force = false } = {}) {
  const mode = Settings.dataMode();
  const range = [7, 30, 90].includes(+rangeDays) ? +rangeDays : 7;
  const base = { mode, live_since: Settings.get('LIVE_SINCE', ''), as_of: new Date().toISOString(), range };
  if (mode !== 'live' && !force) return base; // demo mode: the website keeps its existing demo generator, with the "Sample data · demo" tags
  refreshToday(force);
  const today = istDay(), from = addDays(today, -(range - 1));
  const site = Stats.siteDay(today) || { visits: 0, visitors: 0, impressions: 0, clicks: 0, contact_clicks: 0 };
  const byDay = Object.fromEntries(Stats.siteSeries(from, today).map((r) => [r.day, r]));
  const series = Array.from({ length: range }, (_, i) => { const d = addDays(from, i); const r = byDay[d] || {}; return { day: d, visits: r.visits || 0, banner_views: r.impressions || 0, clicks: r.clicks || 0 }; });
  const names = Object.fromEntries(Catalog.list().map((c) => [c.slug, c.name]));
  return {
    ...base,
    today: {
      visits: site.visits, visitors: site.visitors, banner_views: site.impressions, clicks: site.clicks, contact_clicks: site.contact_clicks,
      click_rate: site.impressions ? site.clicks / site.impressions : 0, // clicks ÷ banner views, never ÷ visits
    },
    people_now: Stats.peopleNow(new Date(Date.now() - 5 * 60e3).toISOString()),
    series,
    sources: pct(Stats.breakdown('source', from, today)).map((r) => ({ name: r.val, visits: r.visits, pct: r.pct })),
    interests: pct(Stats.breakdown('interest', from, today)).map((r) => ({ slug: r.val, name: names[r.val] || 'General', visits: r.visits, pct: r.pct })),
    countries: pct(Stats.breakdown('country', from, today)).map((r) => ({ code: r.val, visits: r.visits, pct: r.pct })),
    devices: pct(Stats.breakdown('device', from, today)).map((r) => ({ name: r.val, visits: r.visits, pct: r.pct })),
  };
}

/** The admin Numbers screen: the real figures, whatever the mode. */
const numbersPayload = (rangeDays) => homePayload(rangeDays, { force: true });

/** Per-banner numbers for the board: since go-live (views, clicks, rate) and today. */
function bannerNumbers(ids) {
  if (Settings.dataMode() !== 'live' || !ids.length) return {};
  refreshToday();
  const all = Stats.bannerTotals(ids), today = Stats.bannerTotals(ids, istDay(), istDay());
  return Object.fromEntries(ids.map((id) => {
    const a = all[id] || {}, d = today[id] || {};
    const views = a.impressions || 0, clicks = a.clicks || 0;
    return [id, { views, clicks, rate: views ? clicks / views : 0, views_today: d.impressions || 0, clicks_today: d.clicks || 0 }];
  }));
}

/* ── Daily job: finalise yesterday at 00:05 IST, refresh today every 5 minutes, keep raw events 90 days ── */
function runDailyJobs() {
  const today = istDay();
  Stats.refreshDay(addDays(today, -1));
  Stats.refreshDay(today);
  Stats.purgeBefore(addDays(today, -90));
}

let timer = null;
function startStatsJobs() {
  if (timer) return;
  try { runDailyJobs(); } catch (e) { console.error('[stats job]', e.message); }
  let lastFinal = istDay();
  timer = setInterval(() => {
    try {
      const ist = new Date(Date.now() + 5.5 * 3600e3);
      if (istDay() !== lastFinal && (ist.getUTCHours() > 0 || ist.getUTCMinutes() >= 5)) { runDailyJobs(); lastFinal = istDay(); } else refreshToday(true);
    } catch (e) { console.error('[stats job]', e.message); }
  }, 5 * 60e3);
  timer.unref?.();
}

module.exports = { track, homePayload, numbersPayload, bannerNumbers, refreshToday, runDailyJobs, startStatsJobs, sourceOf };
