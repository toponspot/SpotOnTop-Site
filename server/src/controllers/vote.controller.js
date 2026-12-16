/* Public weekly vote: board, last week's winner, email code, cast vote. One vote per email per week. */
const crypto = require('crypto');
const config = require('../config');
const Brand = require('../models/brand.model');
const Vote = require('../models/vote.model');
const { hash: H, cycleInfo, ranked, lastWeekWinner } = require('../services/vote.service');
const { clean } = require('../utils/sanitize');
const { isEmail } = require('../utils/validators');
const { now } = require('../utils/time');
const { sendMail } = require('../services/mail.service');
const { voteCode } = require('../templates/voteEmails');

/** GET /api/vote/brands: this week's ranking. */
function board(req, res) {
  const c = cycleInfo(); const list = ranked(c.cycle);
  res.json({ ok: true, ...c, demo: list.some(b => b.is_demo), total_votes: list.reduce((n, b) => n + b.votes, 0), brands: list });
}

/** GET /api/vote/winner: winner of the last finished week (or null). */
function winner(req, res) {
  const w = lastWeekWinner();
  if (!w) return res.json({ ok: true, winner: null });
  res.json({ ok: true, cycle: w.cycle, winner: Brand.findPublicById(w.brand_id), votes: w.votes });
}

/** POST /api/vote/otp: emails a 6-digit code, valid 10 minutes. Without SMTP the code is printed in the server log. */
async function sendCode(req, res) {
  const email = clean((req.body || {}).email, 160).toLowerCase();
  if (!isEmail(email)) return res.status(400).json({ ok: false, error: 'Enter a valid email.' });
  const code = String(crypto.randomInt(0, 1e6)).padStart(6, '0');
  Vote.saveOtp(H(email), H(email + code), Date.now() + 10 * 60e3);
  if (!config.smtp.host || config.mailDisabled) console.log('[vote otp, mail off]', email, code); // local + tests only: no real email is sent
  const m = voteCode(code);
  sendMail(email, m.subject, m.html);
  res.json({ ok: true });
}

/** POST /api/vote/cast: checks the code (max 5 tries), then saves one vote for this email this week. */
function cast(req, res) {
  const b = req.body || {}, email = clean(b.email, 160).toLowerCase(), code = clean(b.code, 6), id = clean(b.brand_id, 60);
  if (!isEmail(email) || !b.consent) return res.status(400).json({ ok: false, error: 'Enter your email and tick the box.' });
  const o = Vote.findOtp(H(email));
  if (!o || o.expires_at < Date.now() || o.tries >= 5) return res.status(400).json({ ok: false, error: 'Code expired. Ask for a new code.' });
  if (H(email + code) !== o.code_hash) { Vote.addOtpTry(H(email)); return res.status(400).json({ ok: false, error: 'Wrong code.' }); }
  if (!Brand.isActive(id)) return res.status(400).json({ ok: false, error: 'Unknown brand.' });
  const c = cycleInfo().cycle;
  try { Vote.addVote(c, id, H(email), now()); }
  catch (e) { return res.status(409).json({ ok: false, error: 'You have already voted this week.' }); }
  Vote.deleteOtp(H(email));
  res.json({ ok: true, brands: ranked(c), your_vote: id });
}

/** GET /api/votes/weekly: the read-only report on Home: top 3, their votes and when voting closes. */
function weekly(req, res) {
  const c = cycleInfo(); const list = ranked(c.cycle);
  res.json({ ok: true, ...c, demo: list.some(b => b.is_demo), total_votes: list.reduce((n, b) => n + b.votes, 0), top: list.slice(0, 3) });
}

module.exports = { board, winner, sendCode, cast, weekly };
