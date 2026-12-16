/* Admin: advertiser brands with their brand ID (SOT-BR), GST details and the name lock (spec sections 10 and 16). */
const { GSTIN_RE, COUNTRIES } = require('../../config/constants');
const Account = require('../../models/brandAccount.model');
const Catalog = require('../../models/catalog.model');
const Audit = require('../../models/audit.model');
const Brand = require('../../services/brandAccount.service');
const { clean, cleanUrl } = require('../../utils/sanitize');
const { isEmail } = require('../../utils/validators');

const LOCKED_FIELDS = ['brand_name', 'company_name', 'gstin', 'catalog_main', 'catalog_second'];

/** GET /api/admin/brand-accounts?q= */
function list(req, res) {
  res.json({ ok: true, catalog: Catalog.list(), rows: Account.list({ q: clean(req.query.q, 80) }) });
}

/** PATCH /api/admin/brand/:id. Names, GSTIN and catalog can change only while unlocked. */
function update(req, res) {
  const a = Account.findById(+req.params.id); if (!a) return res.status(404).json({ ok: false });
  const b = req.body || {}, f = {};
  for (const k of LOCKED_FIELDS) {
    if (b[k] === undefined) continue;
    let v = clean(b[k], k === 'company_name' ? 160 : 120);
    if (k === 'gstin') v = v.toUpperCase().replace(/\s+/g, '');
    if (String(v) === String(a[k] || '')) continue;
    if (Brand.isLocked(a)) return res.status(409).json({ ok: false, error: 'This brand is locked. Use Unlock (with a reason) first.' });
    if (k === 'gstin' && v && !GSTIN_RE.test(v)) return res.status(400).json({ ok: false, error: 'GST number format is not valid.' });
    if ((k === 'catalog_main' || k === 'catalog_second') && v && !Catalog.findByCode(v)) return res.status(400).json({ ok: false, error: 'Unknown catalog.' });
    if ((k === 'brand_name' || k === 'company_name') && v.length < 2) return res.status(400).json({ ok: false, error: 'Name is too short.' });
    f[k] = v;
  }
  for (const k of ['gst_legal_name', 'gst_trade_name', 'verify_note', 'contact_name', 'contact_phone']) if (b[k] !== undefined) f[k] = clean(b[k], k === 'verify_note' ? 255 : 160);
  if (b.contact_email !== undefined) { const v = clean(b.contact_email, 160).toLowerCase(); if (v && !isEmail(v)) return res.status(400).json({ ok: false, error: 'Contact email is not valid.' }); f.contact_email = v; }
  if (b.website !== undefined) f.website = cleanUrl(b.website);
  if (b.country !== undefined && COUNTRIES[b.country]) f.country = b.country;
  if (b.gst_verified !== undefined) f.gst_verified = b.gst_verified ? 1 : 0;
  Account.update(a.id, f);
  if (f.gst_verified !== undefined && f.gst_verified !== a.gst_verified) Audit.log(req.adminUser || 'admin', f.gst_verified ? 'gst_verified' : 'gst_unverified', 'brand', a.brand_code || `#${a.id}`, f.verify_note || a.verify_note || '');
  res.json({ ok: true, row: Account.findById(a.id) });
}

/** POST /api/admin/brand/:id/activate { founding?: true } → brand ID + lock (free Founding Partner when founding). */
function activate(req, res) {
  const a = Account.findById(+req.params.id); if (!a) return res.status(404).json({ ok: false });
  const row = Brand.activate(a.id, { founding: Boolean((req.body || {}).founding), admin: req.adminUser || 'admin' });
  res.json({ ok: true, row });
}

/** POST /api/admin/brand/:id/unlock { reason } (reason required, audit-logged). */
function unlock(req, res) {
  const a = Account.findById(+req.params.id); if (!a) return res.status(404).json({ ok: false });
  const reason = clean((req.body || {}).reason, 300);
  if (reason.length < 5) return res.status(400).json({ ok: false, error: 'Write the reason (and the proof you checked).' });
  res.json({ ok: true, row: Brand.unlock(a.id, { admin: req.adminUser || 'admin', reason }) });
}

module.exports = { list, update, activate, unlock };
