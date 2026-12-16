/* Admin: the Numbers screen, the demo / live switch and the audit log (spec sections 12 and 16). */
const Settings = require('../../models/settings.model');
const Audit = require('../../models/audit.model');
const Stats = require('../../models/stats.model');
const Banner = require('../../models/banner.model');
const { numbersPayload } = require('../../services/stats.service');
const { istDay, addDays } = require('../../utils/ist');
const { clean } = require('../../utils/sanitize');

/** GET /api/admin/numbers?range=7|30|90: real numbers (also while the site is in demo mode, so the team can check them). */
function numbers(req, res) {
  const payload = numbersPayload(req.query.range);
  const ids = Banner.list().map((b) => b.id);
  const from = addDays(istDay(), -(payload.range - 1));
  const totals = Stats.bannerTotals(ids, from, istDay());
  const banners = Banner.list().filter((b) => totals[b.id]).map((b) => {
    const t = totals[b.id]; return { id: b.id, ref: b.ref, brand_name: b.brand_name, views: t.impressions, clicks: t.clicks, contact_clicks: t.contact_clicks, rate: t.impressions ? t.clicks / t.impressions : 0 };
  });
  res.json({ ok: true, settings: Settings.all(), ...payload, banners });
}

/** POST /api/admin/mode { mode: demo|live, live_since?: YYYY-MM-DD } (audit-logged). */
function setMode(req, res) {
  const b = req.body || {};
  if (!['demo', 'live'].includes(b.mode)) return res.status(400).json({ ok: false, error: 'mode must be demo or live' });
  const before = Settings.dataMode();
  Settings.set('DATA_MODE', b.mode);
  if (b.mode === 'live') Settings.set('LIVE_SINCE', /^\d{4}-\d{2}-\d{2}$/.test(clean(b.live_since, 10)) ? clean(b.live_since, 10) : (Settings.get('LIVE_SINCE') || istDay()));
  if (before !== b.mode) Audit.log(req.adminUser || 'admin', 'mode_switch', 'settings', 'DATA_MODE', `${before} → ${b.mode}`);
  res.json({ ok: true, settings: Settings.all() });
}

/** POST /api/admin/settings { PAYMENT_THRESHOLD_INR?, GST_RATE? } (audit-logged). */
function saveSettings(req, res) {
  const b = req.body || {};
  for (const k of ['PAYMENT_THRESHOLD_INR', 'GST_RATE']) {
    if (b[k] === undefined) continue;
    const v = Math.max(0, +b[k]); if (!Number.isFinite(v)) return res.status(400).json({ ok: false });
    const before = Settings.get(k); Settings.set(k, String(v));
    if (String(before) !== String(v)) Audit.log(req.adminUser || 'admin', 'setting_change', 'settings', k, `${before} → ${v}`);
  }
  res.json({ ok: true, settings: Settings.all() });
}

/** GET /api/admin/audit */
function audit(req, res) {
  res.json({ ok: true, rows: Audit.list() });
}

module.exports = { numbers, setMode, saveSettings, audit };
