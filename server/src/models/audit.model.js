/* Admin audit trail (table: audit_log): locks, payments, stage changes, mode switches. Read-only in the admin panel. */
const db = require('../database/connection');
const { now } = require('../utils/time');

function log(admin, action, entity, entityRef, detail = '') {
  db.prepare('INSERT INTO audit_log (ts,admin,action,entity,entity_ref,detail) VALUES (?,?,?,?,?,?)').run(now(), String(admin || 'admin'), action, entity, String(entityRef || ''), String(detail || '').slice(0, 500));
}
const list = (limit = 300) => db.prepare('SELECT * FROM audit_log ORDER BY id DESC LIMIT ?').all(limit);

module.exports = { log, list };
