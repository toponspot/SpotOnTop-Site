/* Admin: brands in the weekly vote (add, edit, hide / show). */
const Brand = require('../../models/brand.model');
const { cycleInfo } = require('../../services/vote.service');
const { clean } = require('../../utils/sanitize');
const { now } = require('../../utils/time');

/** GET /api/admin/brands: every brand, hidden ones too, so they can be shown again. */
function list(req, res) {
  const c = cycleInfo().cycle;
  res.json({ ok: true, cycle: c, brands: Brand.listAllWithVotes(c) });
}

/** POST /api/admin/brands  { id?, name, hook, category, city, logo_url, status: active|hidden, is_demo } (adds or updates) */
function save(req, res) {
  const b = req.body || {}, id = clean(b.id || b.name, 60).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!id || !b.name) return res.status(400).json({ ok: false });
  Brand.upsert({ id, name: clean(b.name, 80), hook: clean(b.hook, 120), category: clean(b.category, 40), city: clean(b.city, 40), logo_url: clean(b.logo_url, 300), status: b.status === 'hidden' ? 'hidden' : 'active', is_demo: b.is_demo === false ? 0 : 1, t: now() });
  res.json({ ok: true, id });
}

module.exports = { list, save };
