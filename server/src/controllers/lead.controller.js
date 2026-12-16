/* Public forms: POST /api/quote and POST /api/waitlist. */
const config = require('../config');
const Lead = require('../models/lead.model');
const { clean, cleanLines } = require('../utils/sanitize');
const { isEmail } = require('../utils/validators');
const { now } = require('../utils/time');
const { sendMail } = require('../services/mail.service');
const { pushToCrm } = require('../services/crm.service');
const { quotePdf } = require('../services/quoteDocument.service');
const emails = require('../templates/leadEmails');

/** Contact, tracking and consent fields shared by both forms. */
function common(b) {
  return {
    name: clean(b.name, 120), email: clean(b.email, 160).toLowerCase(), phone: clean(b.phone, 30), company: clean(b.company, 160), role: clean(b.role, 80),
    utm_source: clean(b.utm_source, 80), utm_medium: clean(b.utm_medium, 80), utm_campaign: clean(b.utm_campaign, 120),
    referrer: clean(b.referrer, 300), page: clean(b.page, 300), consent_at: now(), is_demo: config.demoMode ? 1 : 0,
  };
}

/** Saves the quote, answers with the reference at once, then emails team + visitor (with PDF) and pushes to the CRM. */
async function requestQuote(req, res) {
  const b = req.body || {}, c = common(b);
  if (!c.name || !isEmail(c.email)) return res.status(400).json({ ok: false, error: 'Please enter your name and a valid work email.' });
  if (!b.consent) return res.status(400).json({ ok: false, error: 'Please tick the consent box.' });
  const q = b.quote || {};
  const lead = Lead.create({
    type: 'quote', ...c,
    placement: clean(q.placement, 60), duration_months: Math.max(0, parseInt(q.duration_months) || 0),
    audience: clean(q.audience, 60), extras: JSON.stringify((q.extras || []).slice(0, 10).map(x => clean(x, 60))),
    currency: q.currency === 'USD' ? 'USD' : 'INR',
    subtotal: +q.subtotal || 0, discount: +q.discount || 0, gst: +q.gst || 0, total: +q.total || 0,
    founding_rate: q.founding_rate ? 1 : 0, brand_name: clean(q.brand_name, 120), message: clean(b.message, 1000),
    lines: JSON.stringify(cleanLines(q.lines)),
  });
  res.json({ ok: true, ref: lead.ref });
  let att; try { att = [{ filename: `Spot-On-Top-Quote-${lead.ref}.pdf`, content: await quotePdf(lead), contentType: 'application/pdf' }]; } catch (e) { console.error('[pdf error]', e.message); }
  const team = emails.quoteTeam(lead), customer = emails.quoteCustomer(lead);
  sendMail(config.notifyTo, team.subject, team.html, att);
  sendMail(lead.email, customer.subject, customer.html, att);
  pushToCrm(lead);
}

/** Saves the waitlist signup, answers with the reference, then emails team + visitor and pushes to the CRM. */
async function joinWaitlist(req, res) {
  const b = req.body || {}, c = common(b);
  if (!c.name || !isEmail(c.email)) return res.status(400).json({ ok: false, error: 'Please enter your name and a valid work email.' });
  if (!b.consent) return res.status(400).json({ ok: false, error: 'Please tick the consent box.' });
  const lead = Lead.create({
    type: 'waitlist', ...c, placement: '', duration_months: 0, audience: '', extras: '[]', currency: '', subtotal: 0, discount: 0, gst: 0, total: 0,
    founding_rate: 0, brand_name: '', message: '',
  });
  res.json({ ok: true, ref: lead.ref });
  const team = emails.waitlistTeam(lead), welcome = emails.waitlistWelcome(lead);
  sendMail(config.notifyTo, team.subject, team.html);
  sendMail(lead.email, welcome.subject, welcome.html);
  pushToCrm(lead);
}

module.exports = { requestQuote, joinWaitlist };
