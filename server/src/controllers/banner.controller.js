/* Public banner flow: submit, live banners, free spaces, and the brand's private edit link. */
const crypto = require('crypto');
const config = require('../config');
const { PLACEMENTS } = require('../config/constants');
const Banner = require('../models/banner.model');
const { clean, cleanUrl, cleanColour } = require('../utils/sanitize');
const { isEmail } = require('../utils/validators');
const { now } = require('../utils/time');
const { sendMail } = require('../services/mail.service');
const { saveImage, fileUrl } = require('../services/upload.service');
const emails = require('../templates/bannerEmails');
const Settings = require('../models/settings.model');
const Catalog = require('../models/catalog.model');
const { bannerNumbers } = require('../services/stats.service');
const { istDay } = require('../utils/ist');

/** POST /api/banner: saves as Submitted with a private edit token; emails the brand (receipt + edit link) and the team. */
async function submit(req, res) {
  const b = req.body || {};
  const P = PLACEMENTS[b.placement]; const months = Math.min(12, Math.max(1, parseInt(b.months) || 1));
  const brand = clean(b.brand_name, 80), pitch = clean(b.pitch, 120), email = clean(b.email, 160).toLowerCase(), name = clean(b.name, 100);
  if (!brand || !clean(b.company, 120) || !name || !isEmail(email) || !pitch || !P) return res.status(400).json({ ok: false, error: 'Please fill brand, company, your name, a valid email, placement and the one-line pitch.' });
  if (!b.consent || !b.rights) return res.status(400).json({ ok: false, error: 'Please tick both boxes (consent and content rights).' });
  let logo = '', image = ''; try { logo = saveImage(b.logo); image = saveImage(b.image); } catch (e) { return res.status(400).json({ ok: false, error: e.message }); }
  const token = crypto.randomBytes(18).toString('hex'), ref = Banner.nextRef(), t = now(), amount = P[1] * months;
  Banner.create({ ref, t, brand, company: clean(b.company, 120), name, email, phone: clean(b.phone, 30), website: cleanUrl(b.site_url), placement: b.placement, months, start: clean(b.start_date, 10), pitch, accent: cleanColour(b.accent), logo, image, amount, token, demo: config.demoMode ? 1 : 0, us: clean(b.utm_source, 80), uc: clean(b.utm_campaign, 120) });
  res.json({ ok: true, ref });
  const sum = emails.summary({ brand, placementName: P[0], months, pitch, amount });
  const toBrand = emails.bannerReceived({ ref, name, token, sum });
  const toTeam = emails.bannerSubmittedTeam({ ref, brand, name, email, phone: b.phone, company: b.company, sum });
  sendMail(email, toBrand.subject, toBrand.html);
  sendMail(config.notifyTo, toTeam.subject, toTeam.html);
}

/**
 * GET /api/banners/live: the live banner board (no contact details). Live today first (Home top first), then Scheduled.
 * Each banner carries its own views, clicks and click rate (since go-live) when the site is in live mode.
 */
function listLive(req, res) {
  const d = istDay();
  const rows = Banner.listBoard(d), mode = Settings.dataMode();
  const nums = bannerNumbers(rows.map((r) => r.id));
  const names = Object.fromEntries(Catalog.list().map((c) => [c.code, c.name]));
  res.json({
    ok: true, mode, live_since: Settings.get('LIVE_SINCE', ''),
    banners: rows.map((r) => {
      const cat = r.catalog_main || r.account_catalog || '';
      return {
        id: r.id, ref: r.ref, brand_name: r.brand_name, pitch: r.pitch, website: r.website, placement: r.placement,
        placement_name: PLACEMENTS[r.placement] ? PLACEMENTS[r.placement][0] : r.placement, accent: r.accent, logo: fileUrl(r.logo_file), image: fileUrl(r.image_file),
        demo: !!r.is_demo, status: r.status === 'Live' && !(r.start_date > d) ? 'Live' : 'Scheduled', start_date: r.start_date || '', end_date: r.end_date || '',
        founding_partner: !!(r.is_free_partner || r.is_founding_partner), catalog: cat ? { code: cat, name: names[cat] || '' } : null,
        ...(nums[r.id] || {}),
      };
    }),
  });
}

/** GET /api/banners/availability: total, taken and free spaces per placement ("spaces left" counter). */
function availability(req, res) {
  const SLOTS = config.slots;
  const used = Banner.countTakenByPlacement();
  const u = Object.fromEntries(used.map(r => [r.placement, r.c]));
  res.json({ ok: true, demo: config.demoMode, placements: Object.keys(PLACEMENTS).map(k => ({ id: k, name: PLACEMENTS[k][0], total: SLOTS[k] || 0, taken: Math.min(u[k] || 0, SLOTS[k] || 0), free: Math.max(0, (SLOTS[k] || 0) - (u[k] || 0)) })) });
}

const byToken = (t) => Banner.findByToken(clean(t, 60));

/** GET /api/banner/edit/:token: what the brand may see and change. Brand and company come back as locked. */
function getForEdit(req, res) {
  const r = byToken(req.params.token); if (!r) return res.status(404).json({ ok: false });
  res.json({ ok: true, ref: r.ref, status: r.status, brand_name: r.brand_name, company: r.company, locked: ['brand_name', 'company'], pitch: r.pitch, email: r.email, placement: PLACEMENTS[r.placement] ? PLACEMENTS[r.placement][0] : r.placement, image: fileUrl(r.image_file), logo: fileUrl(r.logo_file), pending: r.pending ? JSON.parse(r.pending) : null });
}

/** POST /api/banner/edit/:token: saves pitch / email / image as a pending edit for review.
    brand_name and company are NEVER read here: they are locked. */
function saveEdit(req, res) {
  const r = byToken(req.params.token); if (!r || ['Rejected', 'Ended'].includes(r.status)) return res.status(404).json({ ok: false });
  const b = req.body || {}, p = r.pending ? JSON.parse(r.pending) : {};
  if (b.pitch !== undefined) { const v = clean(b.pitch, 120); if (!v) return res.status(400).json({ ok: false, error: 'Pitch cannot be empty.' }); p.pitch = v; }
  if (b.email !== undefined) { const v = clean(b.email, 160).toLowerCase(); if (!isEmail(v)) return res.status(400).json({ ok: false, error: 'Enter a valid email.' }); p.email = v; }
  if (b.image) { try { p.image_file = saveImage(b.image); } catch (e) { return res.status(400).json({ ok: false, error: e.message }); } }
  p.at = now(); Banner.setPending(r.id, JSON.stringify(p), now());
  res.json({ ok: true, message: 'Saved. Your changes go live after our team approves them (within 24 hours).' });
  const m = emails.bannerEditWaiting({ banner: r, changed: Object.keys(p).filter(k => k !== 'at') });
  sendMail(config.notifyTo, m.subject, m.html);
}

module.exports = { submit, listLive, availability, getForEdit, saveEdit };
