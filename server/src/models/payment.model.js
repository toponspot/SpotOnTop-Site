/* Payments (table: payments), reference SOT-P-nnnn. Lane A = UPI (marked paid by the team), lane B = Razorpay link. */
const db = require('../database/connection');
const { now } = require('../utils/time');
const { REF_PREFIX } = require('../config/constants');

const nextRef = () => REF_PREFIX.payment + String(db.prepare('SELECT COUNT(*) c FROM payments').get().c + 1).padStart(4, '0');

/** Invoice numbers run on in order: SOT-INV-0001 (format to be confirmed by the CA). */
const nextInvoiceNo = () => 'SOT-INV-' + String(db.prepare('SELECT COUNT(*) c FROM payments WHERE invoice_no IS NOT NULL').get().c + 1).padStart(4, '0');

function create(p) {
  const t = now(), ref = nextRef();
  const info = db.prepare(`INSERT INTO payments (ref,banner_id,lane,amount,gst_amount,currency,status,rzp_link_id,created_at,updated_at)
    VALUES (@ref,@banner_id,@lane,@amount,@gst_amount,@currency,'pending',@rzp_link_id,@t,@t)`).run({ rzp_link_id: null, currency: 'INR', gst_amount: 0, ...p, ref, t });
  return findById(info.lastInsertRowid);
}

const findById = (id) => db.prepare('SELECT * FROM payments WHERE id=?').get(id);
const findByRzpLink = (linkId) => db.prepare('SELECT * FROM payments WHERE rzp_link_id=?').get(linkId);
const findByRzpPayment = (pid) => db.prepare('SELECT * FROM payments WHERE rzp_payment_id=?').get(pid);
const openForBanner = (bannerId) => db.prepare("SELECT * FROM payments WHERE banner_id=? AND status='pending' ORDER BY id DESC").get(bannerId);
const paidForBanner = (bannerId) => db.prepare("SELECT * FROM payments WHERE banner_id=? AND status='paid' ORDER BY id DESC").get(bannerId);

function list({ status } = {}) {
  return db.prepare(`SELECT p.*, b.ref AS banner_ref, b.brand_name, a.brand_code FROM payments p LEFT JOIN banners b ON b.id=p.banner_id LEFT JOIN brand_accounts a ON a.id=b.brand_account_id
    ${status ? 'WHERE p.status=@status' : ''} ORDER BY p.id DESC LIMIT 500`).all(status ? { status } : {});
}

function update(id, fields) {
  const keys = Object.keys(fields); if (!keys.length) return;
  db.prepare(`UPDATE payments SET ${keys.map((k) => k + '=@' + k).join(',')}, updated_at=@updated_at WHERE id=@id`).run({ ...fields, updated_at: now(), id });
}

module.exports = { create, findById, findByRzpLink, findByRzpPayment, openForBanner, paidForBanner, list, update, nextInvoiceNo };
