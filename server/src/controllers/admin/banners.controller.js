/* Admin: banner review, amount, dates, payment and stage changes (each stage sends its email).
   Final build spec: stage changes are audit-logged; "Paid" goes through the payment service (SOT-P, invoice number,
   brand ID SOT-BR + name lock); "Live" is refused unless the banner is paid or a free Founding Partner. */
const crypto = require('crypto');
const { BANNER_STATUSES, PLACEMENTS } = require('../../config/constants');
const config = require('../../config');
const Banner = require('../../models/banner.model');
const Lead = require('../../models/lead.model');
const Account = require('../../models/brandAccount.model');
const Audit = require('../../models/audit.model');
const Settings = require('../../models/settings.model');
const Brand = require('../../services/brandAccount.service');
const Pay = require('../../services/payment.service');
const { clean } = require('../../utils/sanitize');
const { now } = require('../../utils/time');
const { istDay } = require('../../utils/ist');
const { sendMail } = require('../../services/mail.service');
const { fileUrl } = require('../../services/upload.service');
const emails = require('../../templates/bannerEmails');
const finalEmails = require('../../templates/finalBuildEmails');

const GO_LIVE_RULE = 'A banner can go live only when it is approved AND (paid OR a free Founding Partner). Mark it paid or switch on Founding Partner first.';

/** Live / Scheduled / Ended, worked out from the stage and the dates (never stored). */
function displayStatus(b, d = istDay()) {
  if (b.status === 'Ended' || (b.end_date && b.end_date < d && ['Live', 'Paid'].includes(b.status))) return 'Ended';
  const active = ['Live', 'Paid'].includes(b.status) || (b.status === 'Approved' && Number(b.is_free_partner) === 1);
  if (active && b.start_date && b.start_date > d) return 'Scheduled';
  if (b.status === 'Live') return 'Live';
  return '';
}

/** GET /api/admin/banners?status= */
function list(req, res) {
  const s = req.query.status; const rows = Banner.list(s);
  res.json({ ok: true, statuses: BANNER_STATUSES, placements: PLACEMENTS, counts: Banner.countByStatus(), threshold: Settings.paymentThreshold(),
    rows: rows.map(r => ({ ...r, edit_token: undefined, logo: fileUrl(r.logo_file), image: fileUrl(r.image_file), pending: r.pending ? JSON.parse(r.pending) : null, display_status: displayStatus(r) })) });
}

/** PATCH /api/admin/banners/:id
    { apply_pending?, discard_pending?, review_notes?, owner?, payment_ref?, amount?, start_date?, end_date?, free_partner?, status? } */
function update(req, res) {
  const r = Banner.findById(+req.params.id); if (!r) return res.status(404).json({ ok: false });
  const admin = req.adminUser || 'admin';
  const b = req.body || {}, s = { updated_at: now() }; let mail = null;
  if (b.apply_pending && r.pending) { const p = JSON.parse(r.pending); if (p.pitch) s.pitch = p.pitch; if (p.email) s.email = p.email; if (p.image_file) s.image_file = p.image_file; s.pending = null; }
  if (b.discard_pending) s.pending = null;
  for (const k of ['review_notes', 'owner', 'payment_ref']) if (b[k] !== undefined) s[k] = clean(b[k], 1000);
  if (b.amount !== undefined) s.amount = Math.max(0, +b.amount || 0);
  if (b.start_date !== undefined) { s.start_date = clean(b.start_date, 10); const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.start_date); if (m) { const e = new Date(Date.UTC(+m[1], +m[2] - 1 + r.months, +m[3] - 1)); s.end_date = e.toISOString().slice(0, 10); } }
  if (b.end_date !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(clean(b.end_date, 10))) s.end_date = clean(b.end_date, 10);
  if (b.free_partner !== undefined) s.is_free_partner = b.free_partner ? 1 : 0;
  if (b.status) {
    if (!BANNER_STATUSES.includes(b.status)) return res.status(400).json({ ok: false });
    if (b.status === 'Live' && !Pay.canGoLive({ ...r, ...s, status: r.status })) return res.status(409).json({ ok: false, error: GO_LIVE_RULE });
    if (b.status !== 'Paid') s.status = b.status; // Paid is set by the payment service below
    mail = b.status;
  }
  Banner.update(r.id, s);
  if (b.status && b.status !== r.status) Audit.log(admin, 'stage_change', 'banner', r.ref, `${r.status} → ${b.status}`);

  // Free Founding Partner: brand ID + name lock without a payment.
  if (s.is_free_partner !== undefined && s.is_free_partner !== Number(r.is_free_partner || 0)) {
    Audit.log(admin, s.is_free_partner ? 'free_partner_on' : 'free_partner_off', 'banner', r.ref, '');
    if (s.is_free_partner) Brand.activate(Brand.ensureForBanner(Banner.findById(r.id)).id, { founding: true, admin });
  }

  let result = {};
  if (mail === 'Paid') {
    const { payment, account } = Pay.markPaid(Banner.findById(r.id), { admin, utr: s.payment_ref !== undefined ? s.payment_ref : r.payment_ref });
    result = { payment_ref: payment.ref, invoice_no: payment.invoice_no, brand_code: account && account.brand_code };
  }
  res.json({ ok: true, ...result });

  const cur = Banner.findById(r.id), to = cur.email, notes = cur.review_notes;
  let m = null;
  if (mail === 'Approved') {
    m = Number(cur.is_free_partner) === 1
      ? finalEmails.approvedFoundingPartner({ banner: cur })
      : config.bookingMode === 'payments'
        ? finalEmails.approvedHowToPay({ banner: cur, payment: Pay.openPayment(cur, { admin }), threshold: Settings.paymentThreshold() })
        : finalEmails.approvedEnquiryOnly({ banner: cur }); // enquiry-only launch: no payment row or pay details; Mark paid still works later
  }
  if (mail === 'Live') m = emails.bannerLive({ banner: cur });
  if (mail === 'Rejected' || mail === 'Changes requested') m = emails.bannerRejectedOrChanges({ banner: cur, status: mail, notes });
  if (m) sendMail(to, m.subject, m.html);
}

/** POST /api/admin/leads/:id/banner: "Create banner" from an approved enquiry (the banner SOT-B is made from it). */
function createFromLead(req, res) {
  const l = Lead.findById(+req.params.id); if (!l || l.type !== 'quote') return res.status(404).json({ ok: false });
  if (!['Approved', 'Won'].includes(l.status)) return res.status(409).json({ ok: false, error: 'Move the enquiry to Approved first.' });
  const existing = Banner.findByLead(l.id); if (existing) return res.status(409).json({ ok: false, error: `Banner ${existing.ref} already exists for this enquiry.`, ref: existing.ref });
  const placement = placementId(l.placement);
  const months = Math.min(12, Math.max(1, l.duration_months || 1));
  let accountId = l.brand_account_id;
  if (!accountId) { accountId = Account.create({ brand_name: l.brand_name || l.company || l.name, company_name: l.company || l.brand_name || l.name, contact_name: l.name, contact_email: l.email, contact_phone: l.phone || '', gstin: l.gstin || '', country: l.country || 'IN', website: l.website || '', catalog_main: l.catalog_main || '', is_demo: l.is_demo }); Lead.setBrandAccount(l.id, accountId); }
  const acc = Account.findById(accountId);
  const token = crypto.randomBytes(18).toString('hex'), ref = Banner.nextRef();
  const id = Banner.create({ ref, t: now(), status: 'In review', brand: acc.brand_name, company: acc.company_name, name: l.name, email: l.email, phone: l.phone || '', website: acc.website || l.website || '',
    placement, months, start: '', pitch: '', accent: '#FFC72C', logo: '', image: l.banner_file || '', amount: (PLACEMENTS[placement] ? PLACEMENTS[placement][1] : 0) * months, token,
    rights: l.banner_mode === 'upload' && l.banner_file ? 1 : 0, demo: l.is_demo ? 1 : 0, us: l.utm_source || '', uc: l.utm_campaign || '', lead_id: l.id, brand_account_id: accountId, catalog_main: acc.catalog_main || l.catalog_main || '' });
  Audit.log(req.adminUser || 'admin', 'create_banner', 'banner', ref, `from ${l.ref}`);
  res.json({ ok: true, id, ref });
  const sum = emails.summary({ brand: acc.brand_name, placementName: PLACEMENTS[placement] ? PLACEMENTS[placement][0] : placement, months, pitch: '(add it with your private link)', amount: PLACEMENTS[placement] ? PLACEMENTS[placement][1] * months : 0 });
  const m = emails.bannerReceived({ ref, name: l.name, token, sum });
  sendMail(l.email, m.subject, m.html);
}

/** "Home top banner" / "home-top" / "Article inline banner" → placement id. */
function placementId(v) {
  if (PLACEMENTS[v]) return v;
  const s = String(v || '').toLowerCase();
  const hit = Object.entries(PLACEMENTS).find(([, [name]]) => name.toLowerCase() === s);
  if (hit) return hit[0];
  if (s.includes('top')) return 'home-top';
  if (s.includes('middle')) return 'home-middle';
  if (s.includes('article')) return 'article-inline';
  if (s.includes('category')) return 'category';
  if (s.includes('newsletter')) return 'newsletter';
  if (s.includes('founder')) return 'founder-story';
  return 'home-top';
}

module.exports = { list, update, createFromLead, displayStatus };
