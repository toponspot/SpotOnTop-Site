/* Smoke test: npm test  (from the backend folder; starts the app on a temp DB and checks every endpoint) */
const path = require('path');
process.env.MAIL_DISABLED = '1'; // tests never send real email
process.env.DB_FILE = './data/test.db'; process.env.ADMIN_USER = 'admin'; process.env.ADMIN_PASS = 'pw'; process.env.NOTIFY_TO = 'sales@spotontop.com'; process.env.ALLOWED_ORIGINS = 'http://localhost'; process.env.RATE_MAX = '100';
require('fs').rmSync('./data/test.db', { force: true });
const app = require('../src/app'); const assert = require('assert');
const s = app.listen(0, async () => {
  const base = 'http://localhost:' + s.address().port, J = { 'Content-Type': 'application/json' }, A = { Authorization: 'Basic ' + Buffer.from('admin:pw').toString('base64') };
  const post = (u, b) => fetch(base + u, { method: 'POST', headers: J, body: JSON.stringify(b) }).then(async r => [r.status, await r.json()]);
  try {
    let [c, j] = await post('/api/quote', { name: 'Test Buyer', email: 'buyer@example.com', phone: '9999999999', company: 'Test Co', consent: true, utm_source: 'instagram', quote: { placement: 'Home top banner', duration_months: 12, audience: 'India', extras: ['Newsletter mention'], currency: 'INR', subtotal: 480000, discount: 38400, gst: 79488, total: 521088, founding_rate: true, brand_name: 'Test Co',
      lines: [{ label: 'Home top · 12 months', amount: 480000 }, { label: 'Duration discount (8%)', amount: -38400 }, { label: 'Newsletter mention', amount: 12000 }, { label: 'GST (18%)', amount: 79488 }] } });
    assert.equal(c, 200); assert.equal(j.ref, 'SOT-Q-0001');
    [c, j] = await post('/api/quote', { name: '', email: 'bad', consent: true }); assert.equal(c, 400);
    [c, j] = await post('/api/quote', { name: 'A', email: 'a@b.co', consent: false }); assert.equal(c, 400);
    [c, j] = await post('/api/waitlist', { name: 'Wait Lister', email: 'w@example.com', role: 'Brand', consent: true }); assert.equal(j.ref, 'SOT-W-0001');
    [c, j] = await post('/api/waitlist', { name: 'Bot', email: 'bot@x.co', consent: true, website: 'spam.com' }); assert.equal(j.ref, 'SOT-OK');   // honeypot
    let r = await fetch(base + '/api/admin/leads'); assert.equal(r.status, 401);
    r = await fetch(base + '/api/admin/leads?type=quote', { headers: A }); j = await r.json(); assert.equal(j.rows.length, 1); assert.equal(j.rows[0].total, 521088); assert.equal(JSON.parse(j.rows[0].lines).length, 4);
    r = await fetch(base + '/api/admin/leads/' + j.rows[0].id, { method: 'PATCH', headers: { ...J, ...A }, body: JSON.stringify({ status: 'Contacted', owner: 'Aryan', notes: 'Called' }) }); assert.equal((await r.json()).ok, true);
    r = await fetch(base + '/api/admin/leads?status=Contacted', { headers: A }); assert.equal((await r.json()).rows.length, 1);
    r = await fetch(base + '/api/admin/export.csv', { headers: A }); assert.ok((await r.text()).includes('SOT-Q-0001'));
    r = await fetch(base + '/admin/', { headers: A }); assert.equal(r.status, 200);
    // ---- banner submission flow ----
    const png = 'data:image/png;base64,' + Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex').toString('base64');
    [c, j] = await post('/api/banner', { brand_name: 'Test Brand', company: 'Test Co', name: 'Owner', email: 'owner@example.com', phone: '9999999999', site_url: 'https://example.com', placement: 'home-middle', months: 3, pitch: 'Good things, worth passing around.', consent: true, rights: true, image: png, accent: '#7B2FF7' });
    assert.equal(c, 200); assert.equal(j.ref, 'SOT-B-0001');
    [c, j] = await post('/api/banner', { brand_name: 'Bad', company: 'X', name: 'O', email: 'o@x.co', placement: 'home-top', pitch: 'x', consent: true, rights: true, image: 'data:image/png;base64,AAAA' }); assert.equal(c, 400);   // fake image rejected
    [c, j] = await post('/api/banner', { brand_name: 'NoRights', company: 'X', name: 'O', email: 'o@x.co', placement: 'home-top', pitch: 'x', consent: true }); assert.equal(c, 400);
    r = await fetch(base + '/api/admin/banners', { headers: A }); j = await r.json(); assert.equal(j.rows.length, 1); assert.equal(j.rows[0].website, 'https://example.com'); assert.equal(j.rows[0].amount, 165000); assert.equal(j.rows[0].edit_token, undefined);
    const tok = require('better-sqlite3')('./data/test.db').prepare('SELECT edit_token t FROM banners').get().t, bid = j.rows[0].id;
    r = await fetch(base + '/api/banner/edit/' + tok); j = await r.json(); assert.equal(j.brand_name, 'Test Brand'); assert.deepEqual(j.locked, ['brand_name', 'company']);
    [c, j] = await post('/api/banner/edit/' + tok, { pitch: 'New pitch', email: 'new@example.com', brand_name: 'HACKED', company: 'HACKED' }); assert.equal(j.ok, true);
    r = await fetch(base + '/api/admin/banners', { headers: A }); j = await r.json(); assert.equal(j.rows[0].brand_name, 'Test Brand'); assert.equal(j.rows[0].pitch, 'Good things, worth passing around.'); assert.equal(j.rows[0].pending.pitch, 'New pitch');
    const patch = b => fetch(base + '/api/admin/banners/' + bid, { method: 'PATCH', headers: { ...J, ...A }, body: JSON.stringify(b) }).then(x => x.json());
    assert.equal((await patch({ status: 'Approved', amount: 150000, apply_pending: true })).ok, true);
    assert.equal((await patch({ status: 'Paid', payment_ref: 'UTR123', start_date: '2026-12-01' })).ok, true);
    r = await fetch(base + '/api/banners/live'); assert.equal((await r.json()).banners.length, 0);                       // paid but not Live yet
    assert.equal((await patch({ status: 'Live', start_date: new Date().toISOString().slice(0, 10) })).ok, true);
    r = await fetch(base + '/api/banners/live'); j = await r.json(); assert.equal(j.banners.length, 1); assert.equal(j.banners[0].pitch, 'New pitch'); assert.equal(j.banners[0].email, undefined);
    r = await fetch(base + '/api/admin/banners', { headers: A }); j = await r.json(); assert.equal(j.rows[0].payment_status, 'Paid'); assert.ok(j.rows[0].end_date > j.rows[0].start_date);
    r = await fetch(base + '/api/banners/availability'); j = await r.json(); const hm = j.placements.find(x => x.id === 'home-middle'); assert.equal(hm.total, 2); assert.equal(hm.free, 1); assert.equal(j.placements.find(x => x.id === 'home-top').free, 1);
    // ---- vote competition ----
    for (const n of ['Alpha', 'Beta', 'Gamma']) { r = await fetch(base + '/api/admin/brands', { method: 'POST', headers: { ...J, ...A }, body: JSON.stringify({ name: n, hook: n + ' hook' }) }); assert.equal((await r.json()).ok, true); }
    let logged = ''; const ol = console.log; console.log = (...a) => { logged += a.join(' ') + '\n'; };
    [c, j] = await post('/api/vote/otp', { email: 'voter@example.com' }); console.log = ol; assert.equal(j.ok, true);
    const code = (logged.match(/voter@example.com (\d{6})/) || [])[1]; assert.ok(code);
    [c, j] = await post('/api/vote/cast', { email: 'voter@example.com', code: '000000', brand_id: 'beta', consent: true }); assert.equal(c, 400);
    [c, j] = await post('/api/vote/cast', { email: 'voter@example.com', code, brand_id: 'beta', consent: true }); assert.equal(j.ok, true); assert.equal(j.brands[0].id, 'beta');
    r = await fetch(base + '/api/vote/brands'); j = await r.json(); assert.equal(j.brands[0].votes, 1); assert.equal(j.total_votes, 1);
    logged = ''; console.log = (...a) => { logged += a.join(' ') + '\n'; }; await post('/api/vote/otp', { email: 'voter@example.com' }); console.log = ol;
    const code2 = (logged.match(/(\d{6})/) || [])[1]; [c, j] = await post('/api/vote/cast', { email: 'voter@example.com', code: code2, brand_id: 'alpha', consent: true }); assert.equal(c, 409);  // one vote per week
    // ---- quote PDF + email ----
    const { quotePdf, quoteEmailHtml } = require('../src/services/quoteDocument.service'); const L = { ref: 'SOT-Q-0001', created_at: new Date().toISOString(), name: 'Test Buyer', email: 'b@x.co', company: 'Test Co', placement: 'Home top banner', duration_months: 12, audience: 'India', extras: '["Newsletter mention"]', currency: 'INR', subtotal: 480000, discount: 38400, gst: 79488, total: 521088, founding_rate: 1 };
    L.lines = JSON.stringify([{ label: 'Home top · 12 months', amount: 480000 }, { label: 'Duration discount (8%)', amount: -38400 }, { label: 'GST (18%)', amount: 79488 }]);
    const html = quoteEmailHtml(L, false); assert.ok(html.includes('Duration discount (8%)') && html.includes('- ₹38,400'));
    const pdf = await quotePdf(L); assert.ok(pdf.slice(0, 4).toString() === '%PDF'); require('fs').writeFileSync('./data/sample-quote.pdf', pdf); require('fs').writeFileSync('./data/sample-quote-email.html', quoteEmailHtml(L, false));
    assert.ok(require('fs').readFileSync(path.join(__dirname, '..', 'src', 'templates', 'bannerEmails.js'), 'utf8').includes('/banner-submit?t='));   // edit link matches the site route
    // admin: the website's /admin screens (CORS + login without browser popup) and the Brands screen
    r = await fetch(base + '/api/admin/leads', { method: 'OPTIONS', headers: { Origin: 'http://localhost', 'Access-Control-Request-Headers': 'authorization' } });
    assert.equal(r.status, 204); assert.ok(/Authorization/.test(r.headers.get('access-control-allow-headers'))); assert.ok(/PATCH/.test(r.headers.get('access-control-allow-methods')));
    r = await fetch(base + '/api/admin/leads', { headers: { 'X-Admin-Client': 'website' } }); assert.equal(r.status, 401); assert.equal(r.headers.get('www-authenticate'), null);
    r = await fetch(base + '/api/admin/leads'); assert.equal(r.status, 401); assert.ok(r.headers.get('www-authenticate'));
    await fetch(base + '/api/admin/brands', { method: 'POST', headers: { ...J, ...A }, body: JSON.stringify({ name: 'Hidden Co', status: 'hidden' }) });
    j = await (await fetch(base + '/api/admin/brands', { headers: A })).json(); assert.ok(j.brands.some(b => b.name === 'Hidden Co' && b.status === 'hidden'));      // admin sees hidden brands
    j = await (await fetch(base + '/api/vote/brands')).json(); assert.ok(!j.brands.some(b => b.name === 'Hidden Co'));                                                  // the public vote does not
    r = await fetch(base + '/admin/brands.html', { headers: A }); assert.equal(r.status, 200);
    console.log('ALL TESTS PASSED');
  } catch (e) { console.error('TEST FAILED', e); process.exitCode = 1; } finally { s.close(); }
});
