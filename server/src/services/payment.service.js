/*
 * Payment logic (final build spec section 11).
 *   Threshold PAYMENT_THRESHOLD_INR (settings, default ₹50,000 incl. GST): below = UPI lane, at or above = Razorpay link lane.
 *   Lane A (UPI): the team enters the UTR and presses Mark paid. Lane B (Razorpay): the webhook marks it paid after checking
 *   the signature, the amount and the currency. Either way: payment SOT-P paid → invoice number → banner Paid → brand ID + lock.
 *   Go-live rule: a banner can become Live only if it is approved AND (paid OR a free Founding Partner).
 */
const crypto = require('crypto');
const Banner = require('../models/banner.model');
const Payment = require('../models/payment.model');
const Settings = require('../models/settings.model');
const Audit = require('../models/audit.model');
const Brand = require('./brandAccount.service');
const { sendMail } = require('./mail.service');
const emails = require('../templates/finalBuildEmails');
const { now } = require('../utils/time');

/** Total incl. GST for a banner amount (before GST). INR only gets GST; USD shows taxes as applicable (CA to confirm). */
function totals(amount, currency = 'INR') {
  const base = Math.max(0, +amount || 0);
  const gst = currency === 'INR' ? Math.round(base * Settings.gstRate()) : 0;
  return { base, gst, total: base + gst };
}

const laneFor = (totalInr) => (totalInr >= Settings.paymentThreshold() ? 'razorpay' : 'upi');

/** May this banner go live? */
/** Stages a banner can only reach after the team approved it. */
const APPROVED_STAGES = ['Approved', 'Paid', 'Live', 'Ended'];

/**
 * Spec rule: a banner goes live only when it is approved AND (paid OR a free Founding Partner).
 * `banner.status` must be the stage stored now (before the change), so a Submitted or In-review banner can never jump to Live.
 */
function canGoLive(banner) {
  const approved = APPROVED_STAGES.includes(banner.status);
  return approved && (banner.payment_status === 'Paid' || Number(banner.is_free_partner) === 1);
}

/** Opens (or reuses) the pending payment for a banner. */
function openPayment(banner, { lane, rzpLinkId, admin } = {}) {
  const existing = Payment.openForBanner(banner.id);
  const cur = banner.currency || 'INR', t = totals(banner.amount, cur);
  if (existing) {
    const f = {}; if (lane && lane !== existing.lane) f.lane = lane; if (rzpLinkId) f.rzp_link_id = rzpLinkId;
    if (existing.amount !== t.total) { f.amount = t.total; f.gst_amount = t.gst; }
    Payment.update(existing.id, f); return Payment.findById(existing.id);
  }
  const p = Payment.create({ banner_id: banner.id, lane: lane || laneFor(t.total), amount: t.total, gst_amount: t.gst, currency: cur, rzp_link_id: rzpLinkId || null });
  Audit.log(admin || 'system', 'create_payment', 'payment', p.ref, `${banner.ref} · ${p.lane} · ${cur} ${t.total}`);
  return p;
}

/**
 * Marks a banner paid. Creates the payment row if there is none, gives it an invoice number, moves the banner to Paid,
 * creates the brand ID and locks the names, and emails the advertiser. Returns { payment, account }.
 */
function markPaid(banner, { admin = 'system', utr = '', paidOn = '', amountReceived, tdsNote = '', lane, rzpPaymentId } = {}) {
  const pay = openPayment(banner, { lane, admin });
  const fields = { status: 'paid', paid_at: paidOn ? new Date(paidOn + 'T12:00:00+05:30').toISOString() : now(), marked_by: admin, invoice_no: pay.invoice_no || Payment.nextInvoiceNo() };
  if (utr) fields.upi_utr = String(utr).slice(0, 40);
  if (rzpPaymentId) fields.rzp_payment_id = rzpPaymentId;
  fields.amount_received = amountReceived !== undefined && amountReceived !== '' ? Math.max(0, +amountReceived || 0) : pay.amount;
  if (tdsNote) fields.tds_note = String(tdsNote).slice(0, 200);
  Payment.update(pay.id, fields);
  const b = { updated_at: now(), payment_status: 'Paid', paid_at: fields.paid_at };
  if (['Submitted', 'In review', 'Changes requested', 'Approved'].includes(banner.status)) b.status = 'Paid';
  if (utr || rzpPaymentId) b.payment_ref = utr || rzpPaymentId;
  Banner.update(banner.id, b);
  Audit.log(admin, 'mark_paid', 'payment', pay.ref, `${banner.ref} · ${fields.invoice_no} · ${utr || rzpPaymentId || 'no reference'}`);
  const account = Brand.activate(Brand.ensureForBanner(Banner.findById(banner.id)).id, { admin });
  const payment = Payment.findById(pay.id);
  const m = emails.paymentReceived({ banner, payment, account });
  sendMail(banner.email, m.subject, m.html);
  return { payment, account };
}

/** Razorpay webhook signature: HMAC-SHA256 of the raw body with RAZORPAY_WEBHOOK_SECRET. */
function validRazorpaySignature(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET; if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected), b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Handles a verified Razorpay event (payment_link.paid or payment.captured). Matches the payment link id, compares the
 * amount and currency with the payment row (mismatch = flag, not paid) and ignores duplicates. Returns a short status word.
 */
function handleRazorpayEvent(evt) {
  const entity = evt?.payload?.payment?.entity || {};
  const linkId = evt?.payload?.payment_link?.entity?.id || entity.notes?.payment_link_id || '';
  const pid = String(entity.id || '');
  if (!pid) return 'ignored';
  if (Payment.findByRzpPayment(pid)) return 'duplicate';
  const pay = linkId ? Payment.findByRzpLink(linkId) : null;
  if (!pay) return 'unknown_link';
  if (pay.status === 'paid') return 'already_paid';
  const paidAmount = (+entity.amount || 0) / 100, currency = String(entity.currency || '').toUpperCase();
  if (Math.abs(paidAmount - pay.amount) > 0.5 || currency !== pay.currency) {
    Payment.update(pay.id, { flag: `Amount mismatch: received ${currency} ${paidAmount}, expected ${pay.currency} ${pay.amount}`, rzp_payment_id: pid });
    Audit.log('razorpay', 'payment_flagged', 'payment', pay.ref, `received ${currency} ${paidAmount}`);
    return 'flagged';
  }
  const banner = Banner.findById(pay.banner_id); if (!banner) return 'unknown_banner';
  markPaid(banner, { admin: 'razorpay', rzpPaymentId: pid, lane: 'razorpay' });
  return 'paid';
}

module.exports = { APPROVED_STAGES, totals, laneFor, canGoLive, openPayment, markPaid, validRazorpaySignature, handleRazorpayEvent };
