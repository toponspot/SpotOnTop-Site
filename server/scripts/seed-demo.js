/* Fills the admin panel with SAMPLE records so you can see every admin screen populated.
     cd backend && npm run seed:demo            (adds them once; run again with --force to add another set)
   Also available from the project root: npm run seed:demo
   Writes into the same database the server uses (DB_FILE in .env), so the records show up in
   /admin on the server AND in /admin on the website. Works whether the server is running or not.
   Every record is marked as demo. No emails are sent. Do not run on the live database.            */
const fs = require('fs'), path = require('path');
const { ROOT } = require('../src/config/paths');
require('../src/config/loadEnv');                 // backend/.env
process.chdir(ROOT);                              // so ./data/spotontop.db is the same file the server opens
process.env.MAIL_DISABLED = '1';                  // never email the fake addresses
process.env.RATE_MAX = '1000';                    // the spam limit would stop the seed after 8 records
process.env.CRM_WEBHOOK_URL = '';
process.env.DEMO_MODE = 'true';
if (!process.env.ADMIN_PASS) process.env.ADMIN_PASS = 'seed-' + Math.random().toString(36).slice(2);   // only for this run, in memory
const { BRANDS } = require('./seed-vote-brands');
const app = require('../src/app');
const FORCE = process.argv.includes('--force');

const s = app.listen(0, async () => {
  const b = 'http://127.0.0.1:' + s.address().port, J = { 'Content-Type': 'application/json' };
  const A = { ...J, Authorization: 'Basic ' + Buffer.from((process.env.ADMIN_USER || 'admin') + ':' + process.env.ADMIN_PASS).toString('base64') };
  const call = async (method, u, body, h = J) => { const r = await fetch(b + u, { method, headers: h, body: body ? JSON.stringify(body) : undefined }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${method} ${u} → ${r.status} ${j.error || ''}`); return j; };
  try {
    const existing = await call('GET', '/api/admin/leads?type=quote', null, A);
    if (!FORCE && (existing.rows || []).some(r => /^Demo Buyer/.test(r.name || ''))) { console.log('Sample data is already in the database. Run "npm run seed:demo -- --force" to add another set.'); return; }

    // ---- 4 quote requests (SOT-Q-0001..0004 on an empty database) ----
    const quote = (name, company, email, placement, months, audience, extras, total, src, camp) => call('POST', '/api/quote', {
      name, company, email, phone: '+91 90000 00000', consent: true, utm_source: src, utm_medium: src === 'direct' ? '' : 'paid', utm_campaign: camp, page: '/#quote-builder',
      quote: { placement, duration_months: months, audience, extras, currency: 'INR', subtotal: Math.round(total / 1.18), discount: 0, gst: total - Math.round(total / 1.18), total, founding_rate: true, brand_name: company,
      lines: [{ label: `${placement} · ${months} month${months > 1 ? 's' : ''}`, amount: Math.round(total / 1.18) }, ...extras.map(x => ({ label: x, amount: 0 })), { label: 'GST 18%', amount: total - Math.round(total / 1.18) }, { label: 'Total', amount: total }] }
    });
    const q = [];
    q.push(await quote('Demo Buyer One', 'Sample Foods Pvt Ltd', 'one@example.com', 'Home top banner', 12, 'India', ['Newsletter mention'], 535248, 'instagram', 'follower-boost-1'));
    q.push(await quote('Demo Buyer Two', 'Sample Software Co', 'two@example.com', 'Home middle banner', 6, 'India + USA', [], 389400, 'linkedin', 'reel-3'));
    q.push(await quote('Demo Buyer Three', 'Sample Apparel', 'three@example.com', 'Article inline banner', 3, 'USA', ['Founder story'], 128600, 'facebook', 'reel-2'));
    q.push(await quote('Demo Buyer Four', 'Sample Studio', 'four@example.com', 'Home top banner', 1, 'India', [], 47200, 'direct', ''));
    const leads = (await call('GET', '/api/admin/leads?type=quote', null, A)).rows;
    const byRef = ref => leads.find(r => r.ref === ref);
    for (const [ref, status] of [[q[3].ref, 'Quote sent'], [q[2].ref, 'Contacted']]) { const r = byRef(ref); if (r) await call('PATCH', '/api/admin/leads/' + r.id, { status, owner: 'Sales' }, A); }

    // ---- 3 waitlist sign-ups ----
    for (const [name, email, role, company] of [['Demo Lister A', 'a@example.com', 'Brand', 'Sample Brand A'], ['Demo Lister B', 'b@example.com', 'Creator', 'Sample Creator B'], ['Demo Lister C', 'c@example.com', 'Advertising partner', 'Sample Agency C']])
      await call('POST', '/api/waitlist', { name, email, role, company, consent: true, utm_source: 'instagram' });

    // ---- 3 banners (SOT-B-0001..0003 on an empty database) ----
    let img = '';
    try { const f = path.join(ROOT, '..', 'src', 'assets', 'images', 'harlow-pine-banner.webp'); const buf = fs.readFileSync(f); if (buf.length < 1.2 * 1024 * 1024) img = 'data:image/webp;base64,' + buf.toString('base64'); } catch (e) { /* image optional */ }
    const banner = (brand_name, company, name, email, placement, months, pitch, accent, image, site) => call('POST', '/api/banner', { brand_name, company, name, email, phone: '+91 90000 00000', site_url: site, placement, months, start_date: '', pitch, accent, image, consent: true, rights: true, utm_source: 'instagram' });
    const b1 = await banner('Demo Harlow & Pine', 'Sample Pantry Co', 'Demo Owner One', 'b1@example.com', 'home-middle', 3, 'Small-batch pantry staples, big flavour', '#FFC72C', img, 'https://example.com');
    const b2 = await banner('Demo Mango Radio', 'Sample Audio LLP', 'Demo Owner Two', 'b2@example.com', 'newsletter', 1, 'Your daily dose of desi', '#8FA3D6', '', 'https://example.com');
    await banner('Demo Oak & Ink', 'Sample Stationery', 'Demo Owner Three', 'b3@example.com', 'article-inline', 6, 'Custom stationery, made to order', '#7FD3A8', '', 'https://example.com');
    const banners = (await call('GET', '/api/admin/banners', null, A)).rows;
    const bid = ref => (banners.find(r => r.ref === ref) || {}).id;
    if (bid(b1.ref)) await call('PATCH', '/api/admin/banners/' + bid(b1.ref), { status: 'Approved', amount: 150000, owner: 'Sales', review_notes: 'Looks good. Payment details sent.' }, A);
    if (bid(b2.ref)) { await call('PATCH', '/api/admin/banners/' + bid(b2.ref), { status: 'Approved', owner: 'Sales' }, A); await call('PATCH', '/api/admin/banners/' + bid(b2.ref), { status: 'Paid', payment_ref: 'UTR-DEMO-0002' }, A); }

    // ---- 12 brands for the weekly vote ----
    for (const [name, hook, category, city] of BRANDS) await call('POST', '/api/admin/brands', { name, hook, category, city, is_demo: true }, A);

    console.log(`Sample data added: 4 quotes (${q.map(x => x.ref).join(', ')}), 3 waitlist sign-ups, 3 banners, ${BRANDS.length} vote brands.`);
    console.log('Open the admin: http://localhost:3000/admin  or the website at http://localhost:5173/admin');
  } catch (e) { console.error('Seeding failed:', e.message); process.exitCode = 1; }
  finally { s.close(); }
});
