/* Quote requests and waitlist signups (table: leads). All SQL for leads lives here. */
const db = require('../database/connection');
const { now } = require('../utils/time');
const { REF_PREFIX } = require('../config/constants');

/** SOT-Q-0001 for quotes, SOT-W-0001 for the waitlist, SOT-C-0001 for Contact Us messages: count of that type + 1. */
function nextRef(type) {
  const p = REF_PREFIX[type] || 'SOT-W-';
  const n = db.prepare('SELECT COUNT(*) c FROM leads WHERE type=?').get(type).c + 1;
  return p + String(n).padStart(4, '0');
}

/** Saves a new lead with the next reference and returns the stored row. */
// Fields added by the final build spec (Book-a-spot popup, Contact Us). Older callers leave them empty.
const NEW_FIELDS = { brand_account_id: null, catalog_main: '', catalog_second: '', gstin: '', country: '', website: '', banner_mode: '', banner_file: '', origin: 'quote_builder' };

function create(l) {
  const ref = nextRef(l.type), t = now();
  const info = db.prepare(`INSERT INTO leads (ref,type,status,created_at,updated_at,name,email,phone,company,role,placement,duration_months,audience,extras,currency,subtotal,discount,gst,total,founding_rate,brand_name,message,utm_source,utm_medium,utm_campaign,referrer,page,consent_at,is_demo,lines,brand_account_id,catalog_main,catalog_second,gstin,country,website,banner_mode,banner_file,origin)
    VALUES (@ref,@type,'New',@t,@t,@name,@email,@phone,@company,@role,@placement,@duration_months,@audience,@extras,@currency,@subtotal,@discount,@gst,@total,@founding_rate,@brand_name,@message,@utm_source,@utm_medium,@utm_campaign,@referrer,@page,@consent_at,@is_demo,@lines,@brand_account_id,@catalog_main,@catalog_second,@gstin,@country,@website,@banner_mode,@banner_file,@origin)`)
    .run({ ref, t, lines: '[]', ...NEW_FIELDS, ...l });
  return db.prepare('SELECT * FROM leads WHERE id=?').get(info.lastInsertRowid);
}

/** Admin list: optional type, status and free-text search; newest first, max 500. */
function list({ type, status, q }) {
  const w = [], a = [];
  if (type) { w.push('type=?'); a.push(type); } if (status) { w.push('status=?'); a.push(status); }
  if (q) { w.push('(name LIKE ? OR email LIKE ? OR company LIKE ? OR ref LIKE ?)'); const s = `%${q}%`; a.push(s, s, s, s); }
  return db.prepare(`SELECT * FROM leads ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY id DESC LIMIT 500`).all(...a);
}

/** Number of leads per status, optionally for one type. */
function countByStatus(type) {
  return db.prepare('SELECT status, COUNT(*) c FROM leads' + (type ? ' WHERE type=?' : '') + ' GROUP BY status').all(...(type ? [type] : []));
}

/** Updates status / owner / notes (only the keys given) and always updated_at. */
function update(id, changes) {
  const sets = ['updated_at=@t'], p = { t: now(), id };
  if (changes.status !== undefined) { sets.push('status=@status'); p.status = changes.status; }
  if (changes.owner !== undefined) { sets.push('owner=@owner'); p.owner = changes.owner; }
  if (changes.notes !== undefined) { sets.push('notes=@notes'); p.notes = changes.notes; }
  db.prepare(`UPDATE leads SET ${sets.join(',')} WHERE id=@id`).run(p);
}

/** Every lead, newest first (CSV export). */
function all() {
  return db.prepare('SELECT * FROM leads ORDER BY id DESC').all();
}

const findById = (id) => db.prepare('SELECT * FROM leads WHERE id=?').get(id);
const setBrandAccount = (id, accountId) => db.prepare('UPDATE leads SET brand_account_id=? WHERE id=?').run(accountId, id);

module.exports = { nextRef, create, list, countByStatus, update, all, findById, setBrandAccount };
