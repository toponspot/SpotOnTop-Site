/* Admin: payments SOT-P (spec section 11 and 16): list, create, mark paid (UPI lane), mark refunded, CSV. */
const Payment = require('../../models/payment.model');
const Banner = require('../../models/banner.model');
const Audit = require('../../models/audit.model');
const Pay = require('../../services/payment.service');
const Settings = require('../../models/settings.model');
const { clean } = require('../../utils/sanitize');

/** GET /api/admin/payments?status= */
function list(req, res) {
  const status = ['pending', 'paid', 'failed', 'refunded'].includes(req.query.status) ? req.query.status : '';
  res.json({ ok: true, threshold: Settings.paymentThreshold(), rows: Payment.list({ status }) });
}

/** POST /api/admin/payment { banner_id, lane?: upi|razorpay, rzp_link_id? } → opens (or updates) the pending payment. */
function create(req, res) {
  const b = req.body || {}, banner = Banner.findById(+b.banner_id);
  if (!banner) return res.status(404).json({ ok: false, error: 'Unknown banner.' });
  if (banner.payment_status === 'Paid') return res.status(409).json({ ok: false, error: 'This banner is already paid.' });
  const lane = ['upi', 'razorpay'].includes(b.lane) ? b.lane : undefined;
  res.json({ ok: true, row: Pay.openPayment(banner, { lane, rzpLinkId: clean(b.rzp_link_id, 60) || undefined, admin: req.adminUser || 'admin' }) });
}

/** POST /api/admin/payment/:id/paid { utr, date, amount, tds_note } → Mark paid (creates brand ID + invoice number). */
function markPaid(req, res) {
  const p = Payment.findById(+req.params.id); if (!p) return res.status(404).json({ ok: false });
  if (p.status === 'paid') return res.status(409).json({ ok: false, error: 'Already paid.' });
  const b = req.body || {}, utr = clean(b.utr, 40);
  if (p.lane === 'upi' && !utr) return res.status(400).json({ ok: false, error: 'Enter the UTR (bank reference) of the UPI payment.' });
  const date = /^\d{4}-\d{2}-\d{2}$/.test(clean(b.date, 10)) ? clean(b.date, 10) : '';
  const banner = Banner.findById(p.banner_id); if (!banner) return res.status(404).json({ ok: false });
  const out = Pay.markPaid(banner, { admin: req.adminUser || 'admin', utr, paidOn: date, amountReceived: b.amount, tdsNote: clean(b.tds_note, 200), lane: p.lane });
  res.json({ ok: true, payment: out.payment, brand_code: out.account && out.account.brand_code });
}

/** POST /api/admin/payment/:id/refunded { reason } (the refund itself is made in the bank / gateway). */
function markRefunded(req, res) {
  const p = Payment.findById(+req.params.id); if (!p) return res.status(404).json({ ok: false });
  const reason = clean((req.body || {}).reason, 300);
  Payment.update(p.id, { status: 'refunded', flag: reason ? `Refunded: ${reason}` : 'Refunded' });
  Audit.log(req.adminUser || 'admin', 'refund', 'payment', p.ref, reason);
  res.json({ ok: true });
}

/** GET /api/admin/payments.csv */
function exportCsv(req, res) {
  const rows = Payment.list({}); if (!rows.length) return res.type('text/csv').send('');
  const cols = Object.keys(rows[0]); const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  res.type('text/csv').set('Content-Disposition', 'attachment; filename="spotontop-payments.csv"').send([cols.join(','), ...rows.map((r) => cols.map((c) => q(r[c])).join(','))].join('\n'));
}

module.exports = { list, create, markPaid, markRefunded, exportCsv };
