/**
 * Visit / impression / click tracking (final build spec v2, section 12).
 *   - Anonymous first-party ids: visitor (kept in this browser) and session (new after 30 minutes without activity).
 *   - Nothing is collected until the visitor accepts analytics in the cookie notice (ConsentNotice).
 *   - Events go in batches to POST /api/track on the Spot On Top backend (only when VITE_API_BASE_URL is set).
 *   - Team traffic: opening /internal-on marks this browser, and the server leaves it out of every number.
 */
import { API_CONFIG, BACKEND_CONNECTED } from '../config/api.config';
import { getTracking } from './tracking';

const VISITOR_KEY = 'sot:vid';
const SESSION_KEY = 'sot:sid';
const INTERNAL_KEY = 'sot:internal';
export const CONSENT_KEY = 'sot:consent'; // 'all' | 'essential'
const SESSION_MS = 30 * 60 * 1000;

const read = (store, key) => { try { return window[store].getItem(key); } catch { return null; } };
const write = (store, key, value) => { try { window[store].setItem(key, value); } catch { /* storage blocked */ } };
const remove = (store, key) => { try { window[store].removeItem(key); } catch { /* ignore */ } };
const newId = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;

export const consentGiven = () => read('localStorage', CONSENT_KEY) === 'all';
export const consentAnswered = () => Boolean(read('localStorage', CONSENT_KEY));
export const isInternal = () => read('localStorage', INTERNAL_KEY) === '1';

export function setInternal(on) {
  if (on) write('localStorage', INTERNAL_KEY, '1'); else remove('localStorage', INTERNAL_KEY);
  try { document.cookie = `sot_internal=${on ? 1 : 0}; path=/; max-age=${on ? 31536000 : 0}; SameSite=Lax`; } catch { /* ignore */ }
}

function ids() {
  let visitor = read('localStorage', VISITOR_KEY);
  if (!visitor) { visitor = newId('v'); write('localStorage', VISITOR_KEY, visitor); }
  let session = null;
  try { session = JSON.parse(read('localStorage', SESSION_KEY) || 'null'); } catch { session = null; }
  const now = Date.now();
  if (!session || now - session.last > SESSION_MS) session = { id: newId('s'), last: now };
  session.last = now;
  write('localStorage', SESSION_KEY, JSON.stringify(session));
  return { visitor, session: session.id };
}

/** A rough country hint from the browser's time zone (the server prefers a CDN country header when there is one). */
function countryHint() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (/Asia\/(Kolkata|Calcutta)/.test(zone)) return 'IN';
    if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Kentucky|Boise)/.test(zone) || zone === 'Pacific/Honolulu') return 'US';
  } catch { /* ignore */ }
  return '';
}

/* ── Page views: an impression counts once per banner per page view ── */
let pageView = newId('p');
export const newPageView = () => { pageView = newId('p'); return pageView; };
export const currentPageView = () => pageView;

/* ── Batching ── */
let queue = [];
let timer = 0;

function payload(events) {
  const { visitor, session } = ids();
  const t = getTracking();
  return {
    session_id: session, visitor_id: visitor, events,
    utm_source: t.utm_source, utm_medium: t.utm_medium, utm_campaign: t.utm_campaign, referrer: t.referrer,
    country: countryHint(), internal: isInternal(), webdriver: Boolean(navigator.webdriver),
  };
}

export function flush(useBeacon = false) {
  window.clearTimeout(timer); timer = 0;
  if (!queue.length || !BACKEND_CONNECTED) { queue = []; return; }
  const body = JSON.stringify(payload(queue.splice(0, 50)));
  const url = `${API_CONFIG.baseUrl}/api/track`;
  if (useBeacon && navigator.sendBeacon) {
    navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }));
  } else {
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body, keepalive: true }).catch(() => {});
  }
  if (queue.length) flush(useBeacon);
}

function push(event) {
  if (!consentGiven() || !BACKEND_CONNECTED) return;
  queue.push(event);
  if (!timer) timer = window.setTimeout(() => flush(false), 4000);
}

if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush(true));
  window.addEventListener('pagehide', () => flush(true));
}

/** Only real banners (numeric ids from the backend) are counted; demo cards are not. */
const realBanner = (id) => Number.isInteger(+id) && +id > 0;

/**
 * A click on a "Coming soon" card or on "See what is coming". Same consent rule as everything else here. Goes to our own
 * server and, when Google Tag Manager is set up, to the data layer as event "feature_click" with the feature's name.
 */
export function trackFeature(name) {
  if (!consentGiven()) return;
  if (window.dataLayer) window.dataLayer.push({ event: 'feature_click', feature: name });
  push({ type: 'feature_click', view_id: name });
}

export const trackVisit = () => push({ type: 'visit' });
export const trackImpression = (bannerId) => realBanner(bannerId) && push({ type: 'impression', banner_id: +bannerId, view_id: pageView });
export const trackClick = (bannerId) => realBanner(bannerId) && push({ type: 'click', banner_id: +bannerId });
export const trackContactClick = (bannerId) => realBanner(bannerId) && push({ type: 'contact_click', banner_id: +bannerId });
