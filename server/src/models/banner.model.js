/* Banner submissions (table: banners). All SQL for banners lives here. */
const db = require('../database/connection');

/** SOT-B-0001: count of banners + 1. */
const nextRef = () => 'SOT-B-' + String(db.prepare('SELECT COUNT(*) c FROM banners').get().c + 1).padStart(4, '0');

function create(p) {
  const info = db.prepare(`INSERT INTO banners (ref,created_at,updated_at,status,brand_name,company,contact_name,email,phone,website,placement,months,start_date,pitch,accent,logo_file,image_file,amount,edit_token,consent_at,rights_confirmed,is_demo,utm_source,utm_campaign,lead_id,brand_account_id,catalog_main)
      VALUES (@ref,@t,@t,@status,@brand,@company,@name,@email,@phone,@website,@placement,@months,@start,@pitch,@accent,@logo,@image,@amount,@token,@t,@rights,@demo,@us,@uc,@lead_id,@brand_account_id,@catalog_main)`)
    .run({ status: 'Submitted', rights: 1, lead_id: null, brand_account_id: null, catalog_main: '', ...p });
  return info.lastInsertRowid;
}

/** Banners that are Live and inside their dates on day `d` (YYYY-MM-DD). */
function listLive(d) {
  return db.prepare(`SELECT ref,brand_name,pitch,website,placement,accent,logo_file,image_file,is_demo FROM banners WHERE status='Live' AND (start_date IS NULL OR start_date='' OR start_date<=?) AND (end_date IS NULL OR end_date='' OR end_date>=?) ORDER BY id DESC`).all(d, d);
}

/**
 * Live banner board (spec block 3): banners that are Live today, plus Scheduled ones (Live, or Paid, or a free
 * Founding Partner, with a start date still ahead). Ended banners are not shown on Home.
 */
function listBoard(d) {
  return db.prepare(`SELECT b.id,b.ref,b.brand_name,b.pitch,b.website,b.placement,b.accent,b.logo_file,b.image_file,b.is_demo,b.status,b.start_date,b.end_date,
      b.is_free_partner,b.catalog_main,a.brand_code,a.is_founding_partner,a.catalog_main AS account_catalog
    FROM banners b LEFT JOIN brand_accounts a ON a.id=b.brand_account_id
    WHERE (b.status='Live' AND (b.start_date IS NULL OR b.start_date='' OR b.start_date<=@d) AND (b.end_date IS NULL OR b.end_date='' OR b.end_date>=@d))
       OR ((b.status IN ('Live','Paid') OR (b.status='Approved' AND b.is_free_partner=1)) AND b.start_date>@d)
    ORDER BY (b.placement='home-top') DESC, b.start_date, b.id`).all({ d });
}

/** Taken spaces per placement: approved (held for the brand), paid or live. */
function countTakenByPlacement() {
  return db.prepare("SELECT placement, COUNT(*) c FROM banners WHERE status IN ('Approved','Paid','Live') GROUP BY placement").all();
}

const findByToken = (token) => db.prepare('SELECT * FROM banners WHERE edit_token=?').get(token);
const findById = (id) => db.prepare('SELECT * FROM banners WHERE id=?').get(id);

/** Stores a brand's edit (waiting for review) as JSON. */
function setPending(id, pendingJson, updatedAt) {
  db.prepare('UPDATE banners SET pending=?, updated_at=? WHERE id=?').run(pendingJson, updatedAt, id);
}

/** Admin list, optionally one status; newest first, max 500. */
function list(status) {
  return db.prepare(`SELECT b.*, a.brand_code, a.is_founding_partner, a.locked_at FROM banners b LEFT JOIN brand_accounts a ON a.id=b.brand_account_id
    ${status ? 'WHERE b.status=?' : ''} ORDER BY b.id DESC LIMIT 500`).all(...(status ? [status] : []));
}

const findByLead = (leadId) => db.prepare('SELECT * FROM banners WHERE lead_id=?').get(leadId);

const countByStatus = () => db.prepare('SELECT status, COUNT(*) c FROM banners GROUP BY status').all();

/** Updates the given columns. Keys come from the controller's own list, never from the request. */
function update(id, fields) {
  const keys = Object.keys(fields);
  db.prepare(`UPDATE banners SET ${keys.map((k) => k + '=@' + k).join(',')} WHERE id=@id`).run({ ...fields, id });
}

module.exports = { findByLead, nextRef, create, listLive, listBoard, countTakenByPlacement, findByToken, findById, setPending, list, countByStatus, update };
