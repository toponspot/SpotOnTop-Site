/*
 * Unique brand ID and name locking (final build spec section 10).
 *   Draft brand (at enquiry) → … → Paid OR free Founding Partner → brand_code SOT-BR-nnnn + names LOCKED.
 * Locked for the advertiser: brand name, company name, GSTIN, catalog. Unlock is admin-only, needs a reason and is audit-logged.
 */
const Account = require('../models/brandAccount.model');
const Banner = require('../models/banner.model');
const Audit = require('../models/audit.model');
const { now } = require('../utils/time');

/** The brand account of a banner, made from the banner's own details the first time it is needed. */
function ensureForBanner(banner) {
  if (banner.brand_account_id) { const a = Account.findById(banner.brand_account_id); if (a) return a; }
  const id = Account.create({
    brand_name: banner.brand_name, company_name: banner.company || banner.brand_name, website: banner.website || '',
    catalog_main: banner.catalog_main || '', contact_name: banner.contact_name || '', contact_email: banner.email || '', contact_phone: banner.phone || '',
    is_demo: banner.is_demo ? 1 : 0,
  });
  Banner.update(banner.id, { brand_account_id: id });
  return Account.findById(id);
}

/**
 * Gives the account its brand ID and locks the names (once; calling it again keeps the same code).
 * `founding` = free Founding Partner activation (no payment). Returns the updated account.
 */
function activate(accountId, { founding = false, admin = 'system', reason = '' } = {}) {
  const a = Account.findById(accountId); if (!a) return null;
  const fields = {};
  if (!a.brand_code) { fields.brand_code = Account.nextCode(); fields.locked_at = now(); }
  else if (!a.locked_at) fields.locked_at = now();
  if (founding && !a.is_founding_partner) fields.is_founding_partner = 1;
  if (Object.keys(fields).length) {
    Account.update(a.id, fields);
    const code = fields.brand_code || a.brand_code;
    if (fields.brand_code) Audit.log(admin, 'create_brand_code', 'brand', code, `${a.brand_name} · ${founding ? 'Founding Partner (free)' : 'paid'}${reason ? ' · ' + reason : ''}`);
    else if (fields.locked_at) Audit.log(admin, 'lock_name', 'brand', code, a.brand_name);
    if (fields.is_founding_partner) Audit.log(admin, 'founding_partner_on', 'brand', code, a.brand_name);
  }
  return Account.findById(a.id);
}

/** Admin only: opens the names for a change (with proof). The brand ID stays; lock again with activate(). */
function unlock(accountId, { admin, reason }) {
  const a = Account.findById(accountId); if (!a || !a.locked_at) return a;
  Account.update(a.id, { locked_at: null });
  Audit.log(admin, 'unlock_name', 'brand', a.brand_code || `#${a.id}`, reason);
  return Account.findById(a.id);
}

const isLocked = (a) => Boolean(a && a.locked_at);

module.exports = { ensureForBanner, activate, unlock, isLocked };
