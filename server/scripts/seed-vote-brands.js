/**
 * Adds the 12 starting brands to the weekly community vote (same list as the site's demo).
 *   npm run seed:vote-brands -- http://localhost:3000        (uses ADMIN_USER / ADMIN_PASS from .env or the environment)
 *   (same as: node scripts/seed-vote-brands.js http://localhost:3000)
 * Run it once after the backend is up. Re-running only updates the same 12 brands.
 * To change the real list later: POST /api/admin/brands  { name, hook, category, city, status: "active" | "hidden", is_demo: false }
 */
require('../src/config/loadEnv');                 // backend/.env

const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const BRANDS = [
  ['Kaveri Silk House', 'Chosen by editors, not bought', 'Handloom', 'Chennai'],
  ['Harlow & Pine', 'Small-batch pantry staples, big flavour', 'Pantry', 'Portland, Oregon'],
  ['Mango Radio', 'Your daily dose of desi', 'Audio', 'Bengaluru'],
  ['Beeru Kitchen', 'Home chef thalis, Ulwe', 'Food', 'Navi Mumbai'],
  ['Nuvo Fit', 'Gym gear that lasts', 'Fitness', 'Delhi'],
  ['Tara Studio', 'Wedding films, told slowly', 'Media', 'Bengaluru'],
  ['Oak & Ink', 'Custom stationery', 'Gifts', 'Jaipur'],
  ['Zari Lane', 'Bridal zari borders', 'Fashion', 'Surat'],
  ['Pixel Pawa', 'Indie game studio', 'Tech', 'Hyderabad'],
  ['Chai Circuit', 'Cafe chain, 6 cities', 'Food', 'Kolkata'],
  ['Lotus Leaf', 'Organic skincare', 'Beauty', 'Pune'],
  ['Mehta Tools', 'Industrial fasteners', 'B2B', 'Mumbai'],
];

module.exports = { BRANDS };
if (require.main === module) (async () => {
  const auth = 'Basic ' + Buffer.from(`${process.env.ADMIN_USER || 'admin'}:${process.env.ADMIN_PASS || ''}`).toString('base64');
  for (const [name, hook, category, city] of BRANDS) {
    const r = await fetch(BASE + '/api/admin/brands', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: auth }, body: JSON.stringify({ name, hook, category, city, is_demo: true }) });
    console.log(r.ok ? 'added ' : `FAILED (${r.status}) `, name);
    if (!r.ok) process.exitCode = 1;
  }
})();
