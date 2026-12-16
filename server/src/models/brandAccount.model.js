/* Advertiser brands (table: brand_accounts). A draft row is made at enquiry time; brand_code SOT-BR-nnnn and the
   name lock are added only when the brand pays or is activated as a free Founding Partner (spec section 10). */
const db = require('../database/connection');
const { now } = require('../utils/time');
const { REF_PREFIX } = require('../config/constants');

function create(p) {
  const t = now();
  const info = db.prepare(`INSERT INTO brand_accounts (brand_name,company_name,gstin,country,website,catalog_main,catalog_second,contact_name,contact_email,contact_phone,is_demo,created_at,updated_at)
    VALUES (@brand_name,@company_name,@gstin,@country,@website,@catalog_main,@catalog_second,@contact_name,@contact_email,@contact_phone,@is_demo,@t,@t)`)
    .run({ gstin: '', country: 'IN', website: '', catalog_main: '', catalog_second: '', contact_name: '', contact_phone: '', is_demo: 1, ...p, t });
  return info.lastInsertRowid;
}

const findById = (id) => db.prepare('SELECT * FROM brand_accounts WHERE id=?').get(id);
const findByCode = (code) => db.prepare('SELECT * FROM brand_accounts WHERE brand_code=?').get(code);

function list({ q } = {}) {
  const w = q ? 'WHERE brand_name LIKE @q OR company_name LIKE @q OR brand_code LIKE @q OR gstin LIKE @q OR contact_email LIKE @q' : '';
  return db.prepare(`SELECT a.*, (SELECT COUNT(*) FROM banners b WHERE b.brand_account_id=a.id) banners FROM brand_accounts a ${w} ORDER BY a.id DESC LIMIT 500`).all(q ? { q: `%${q}%` } : {});
}

/** Next free SOT-BR-nnnn (count of codes already given + 1). */
const nextCode = () => REF_PREFIX.brand + String(db.prepare('SELECT COUNT(*) c FROM brand_accounts WHERE brand_code IS NOT NULL').get().c + 1).padStart(4, '0');

/** Updates the given columns. Keys come from the controller's own allow-list, never from the request. */
function update(id, fields) {
  const keys = Object.keys(fields); if (!keys.length) return;
  db.prepare(`UPDATE brand_accounts SET ${keys.map((k) => k + '=@' + k).join(',')}, updated_at=@updated_at WHERE id=@id`).run({ ...fields, updated_at: now(), id });
}

module.exports = { create, findById, findByCode, list, nextCode, update };
