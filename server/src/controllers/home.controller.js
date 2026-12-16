/* Numbers for the website: GET /api/home (one object for the whole Home page) and POST /api/track (browser events). */
const { homePayload, track: saveEvents } = require('../services/stats.service');

/** GET /api/home?range=7|30|90 */
function home(req, res) {
  res.json({ ok: true, ...homePayload(req.query.range) });
}

/* At most 120 tracking calls per IP per minute (the browser batches events, so this is generous). */
const hits = new Map();
function limited(ip) {
  const t = Date.now(), a = (hits.get(ip) || []).filter((x) => t - x < 60e3); a.push(t); hits.set(ip, a);
  if (hits.size > 5000) hits.clear();
  return a.length > 120;
}

/** POST /api/track: a batch of events. Accepts JSON, or text/plain JSON from navigator.sendBeacon. Always answers fast. */
function track(req, res) {
  if (limited(req.ip)) return res.status(429).json({ ok: false });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { return res.status(400).json({ ok: false }); } }
  let stored = 0;
  try { stored = saveEvents(req, body); } catch (e) { console.error('[track]', e.message); }
  res.json({ ok: true, stored });
}

module.exports = { home, track };
