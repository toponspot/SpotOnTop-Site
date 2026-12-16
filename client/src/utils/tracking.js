/**
 * Campaign tracking: remembers utm_source / utm_medium / utm_campaign from the FIRST page the visitor
 * landed on (sessionStorage), so a quote or waitlist form sent later still says "instagram / reel-2".
 * Sent with every form; saved by the backend and shown in the admin panel.
 */
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];

export function captureTracking() {
  try {
    const params = new URLSearchParams(window.location.search);
    KEYS.forEach((key) => params.get(key) && window.sessionStorage.setItem(`sot_${key}`, params.get(key)));
  } catch {
    /* storage unavailable */
  }
}

export function getTracking() {
  const params = new URLSearchParams(window.location.search);
  const out = {};
  KEYS.forEach((key) => {
    let value = '';
    try {
      value = window.sessionStorage.getItem(`sot_${key}`) || '';
    } catch {
      /* ignore */
    }
    out[key] = value || params.get(key) || '';
  });
  return { ...out, referrer: document.referrer || '', page: window.location.pathname + window.location.hash };
}
