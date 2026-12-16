/* Admin: quote requests and waitlist (list, update stage / owner / notes, CSV export). */
const { LEAD_STATUSES } = require('../../config/constants');
const Lead = require('../../models/lead.model');
const { clean } = require('../../utils/sanitize');

/** GET /api/admin/leads?type=&status=&q= */
function list(req, res) {
  const { type, status, q } = req.query;
  const rows = Lead.list({ type, status, q });
  const counts = Lead.countByStatus(type);
  res.json({ ok: true, statuses: LEAD_STATUSES, counts, rows });
}

/** PATCH /api/admin/leads/:id  { status?, owner?, notes? } */
function update(req, res) {
  const { status, owner, notes } = req.body || {}; const changes = {};
  if (status) { if (!LEAD_STATUSES.includes(status)) return res.status(400).json({ ok: false }); changes.status = status; }
  if (owner !== undefined) changes.owner = clean(owner, 80);
  if (notes !== undefined) changes.notes = clean(notes, 2000);
  Lead.update(+req.params.id, changes);
  res.json({ ok: true });
}

/** GET /api/admin/export.csv: every lead, every column. */
function exportCsv(req, res) {
  const rows = Lead.all(); if (!rows.length) return res.type('text/csv').send('');
  const cols = Object.keys(rows[0]); const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  res.type('text/csv').set('Content-Disposition', 'attachment; filename="spotontop-leads.csv"').send([cols.join(','), ...rows.map(r => cols.map(c => q(r[c])).join(','))].join('\n'));
}

module.exports = { list, update, exportCsv };
