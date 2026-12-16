/* Site settings (table: settings): DATA_MODE (demo | live), LIVE_SINCE, PAYMENT_THRESHOLD_INR, GST_RATE. */
const db = require('../database/connection');
const { now } = require('../utils/time');

const get = (key, fallback = '') => db.prepare('SELECT value FROM settings WHERE key=?').get(key)?.value ?? fallback;
const set = (key, value) => db.prepare('INSERT INTO settings (key,value,updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at').run(key, String(value), now());
const all = () => Object.fromEntries(db.prepare('SELECT key,value FROM settings').all().map((r) => [r.key, r.value]));

/** 'demo' or 'live'. Every number on the site follows this one switch. */
const dataMode = () => (get('DATA_MODE', 'demo') === 'live' ? 'live' : 'demo');
const paymentThreshold = () => Math.max(0, +get('PAYMENT_THRESHOLD_INR', '50000') || 50000);
const gstRate = () => Math.max(0, +get('GST_RATE', '18') || 0) / 100;

module.exports = { get, set, all, dataMode, paymentThreshold, gstRate };
