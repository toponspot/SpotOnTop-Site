/* Spam protection for public forms:
   1. in-memory rate limit: RATE_MAX submissions per IP per 10 minutes (default 8);
   2. honeypot field "website": bots fill it, humans never see it, so we answer OK and save nothing. */
const config = require('../config');

const hits = new Map();
function limited(ip) {
  const t = Date.now(), a = (hits.get(ip) || []).filter((x) => t - x < 600000); a.push(t); hits.set(ip, a);
  return a.length > config.rateMax;
}

function formGuard(req, res, next) {
  if (limited(req.ip)) return res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' });
  if (req.body && req.body.website) return res.json({ ok: true, ref: 'SOT-OK' });
  next();
}

module.exports = formGuard;
