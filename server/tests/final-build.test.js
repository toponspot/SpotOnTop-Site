/* Final build spec v2 checks (section 17): Book-a-spot enquiry, catalog, tracking + one source of numbers, demo/live switch,
   brand ID + name lock, payments (UPI mark paid, Razorpay webhook), go-live rule, Founding Partner, audit log.
   Run: npm test (from the backend folder). Uses a temporary database and never sends email. */
process.env.MAIL_DISABLED = '1';
process.env.DB_FILE = './data/test-final.db'; process.env.ADMIN_USER = 'admin'; process.env.ADMIN_PASS = 'pw'; process.env.NOTIFY_TO = 'sales@spotontop.com';
process.env.ALLOWED_ORIGINS = 'http://localhost'; process.env.RATE_MAX = '200'; process.env.RAZORPAY_WEBHOOK_SECRET = 'whsec_test'; process.env.BOOKING_MODE = 'payments';
for (const f of ['', '-wal', '-shm']) require('fs').rmSync('./data/test-final.db' + f, { force: true });
const crypto = require('crypto');
const assert = require('assert');
const app = require('../src/app');

const s = app.listen(0, async () => {
  const base = 'http://localhost:' + s.address().port;
  const J = { 'Content-Type': 'application/json' }, A = { Authorization: 'Basic ' + Buffer.from('admin:pw').toString('base64') };
  const call = (m, u, b, h = {}) => fetch(base + u, { method: m, headers: { ...J, ...h }, body: b === undefined ? undefined : JSON.stringify(b) }).then(async (r) => [r.status, await r.json().catch(() => ({}))]);
  const get = (u, h) => call('GET', u, undefined, h), post = (u, b, h) => call('POST', u, b, h), patch = (u, b) => call('PATCH', u, b, A);
  const UA = { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1' };
  try {
    // ---- catalog ----
    let [c, j] = await get('/api/catalog'); assert.equal(j.catalog.length, 52); assert.equal(j.catalog[0].code, 'C01');

    // ---- Book a spot: section 9 ----
    const enquiry = { brand_name: 'Harlow & Pine', company_name: 'Harlow & Pine Pvt Ltd', catalog_main: 'C01', country: 'IN', placement: 'home-top', duration_months: 3, audience: 'IN', banner_mode: 'custom', name: 'Priya', email: 'Priya@Example.com', consent: true, utm_source: 'meta', utm_campaign: 'food-and-beverages' };
    [c, j] = await post('/api/enquiry', enquiry); assert.equal(c, 200); assert.equal(j.ref, 'SOT-Q-0001'); assert.equal(j.total, undefined);        // no price
    [c, j] = await post('/api/enquiry', { ...enquiry, gstin: '27abcde1234f1z5' }); assert.equal(j.ref, 'SOT-Q-0002');                                // lower case is accepted, stored upper case
    [c, j] = await post('/api/enquiry', { ...enquiry, gstin: '12345' }); assert.equal(c, 400); assert.equal(j.field, 'gstin');                        // wrong format = friendly error
    [c, j] = await post('/api/enquiry', { ...enquiry, catalog_second: 'C01' }); assert.equal(c, 400); assert.equal(j.field, 'catalog_second');      // second must differ
    [c, j] = await post('/api/enquiry', { ...enquiry, catalog_main: 'X99' }); assert.equal(c, 400);
    [c, j] = await post('/api/enquiry', { ...enquiry, consent: false }); assert.equal(c, 400); assert.equal(j.field, 'consent');
    [c, j] = await post('/api/enquiry', { ...enquiry, country: 'US', gstin: 'NOT-A-GST' }); assert.equal(c, 200);                                    // USA: no GST, ignored
    [c, j] = await get('/api/admin/leads?type=quote', A);
    const q2 = j.rows.find((r) => r.ref === 'SOT-Q-0002'); assert.equal(q2.gstin, '27ABCDE1234F1Z5'); assert.equal(q2.catalog_main, 'C01'); assert.equal(q2.origin, 'book_popup'); assert.equal(q2.utm_source, 'meta'); assert.ok(q2.brand_account_id);
    [c, j] = await get('/api/admin/brand-accounts', A); assert.equal(j.rows.length, 3); assert.ok(j.rows.every((r) => r.brand_code === null));        // draft brands, no ID yet

    // ---- Contact Us ----
    [c, j] = await post('/api/contact', { name: 'Ana', email: 'ana@example.com', message: 'Hello there', consent: true }); assert.equal(j.ref, 'SOT-C-0001');
    [c, j] = await post('/api/contact', { name: 'Ana', email: 'ana@example.com', message: 'Hi' }); assert.equal(c, 400);

    // ---- Create banner from enquiry, go-live rule, UPI payment, brand ID + lock ----
    const q1 = (await get('/api/admin/leads?type=quote', A))[1].rows.find((r) => r.ref === 'SOT-Q-0001');
    [c, j] = await post(`/api/admin/leads/${q1.id}/banner`, {}, A); assert.equal(c, 409);                                                             // not approved yet
    await patch(`/api/admin/leads/${q1.id}`, { status: 'Approved' });
    [c, j] = await post(`/api/admin/leads/${q1.id}/banner`, {}, A); assert.equal(j.ref, 'SOT-B-0001'); const b1 = j.id;
    [c, j] = await post(`/api/admin/leads/${q1.id}/banner`, {}, A); assert.equal(c, 409);                                                             // only once
    const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
    [c, j] = await patch(`/api/admin/banners/${b1}`, { status: 'Live', start_date: today }); assert.equal(c, 409);                                   // cannot go live unpaid
    [c, j] = await patch(`/api/admin/banners/${b1}`, { status: 'Approved', amount: 40000 }); assert.equal(c, 200);                                    // opens payment SOT-P-0001
    [c, j] = await get('/api/admin/payments', A); assert.equal(j.rows.length, 1); const p1 = j.rows[0];
    assert.equal(p1.ref, 'SOT-P-0001'); assert.equal(p1.amount, 47200); assert.equal(p1.gst_amount, 7200); assert.equal(p1.lane, 'upi');            // 40,000 + 18% < 50,000 → UPI lane
    [c, j] = await post(`/api/admin/payment/${p1.id}/paid`, {}, A); assert.equal(c, 400);                                                             // UTR needed
    [c, j] = await post(`/api/admin/payment/${p1.id}/paid`, { utr: 'UTR998877', date: today }, A); assert.equal(j.brand_code, 'SOT-BR-0001'); assert.equal(j.payment.invoice_no, 'SOT-INV-0001');
    [c, j] = await get('/api/admin/banners', A); const bb = j.rows.find((r) => r.id === b1); assert.equal(bb.payment_status, 'Paid'); assert.equal(bb.status, 'Paid'); assert.equal(bb.brand_code, 'SOT-BR-0001'); assert.ok(bb.locked_at);
    [c, j] = await patch(`/api/admin/banners/${b1}`, { status: 'Live', start_date: today }); assert.equal(c, 200);                                   // now allowed
    // names are locked
    const acc = (await get('/api/admin/brand-accounts', A))[1].rows.find((r) => r.brand_code === 'SOT-BR-0001');
    [c, j] = await patch(`/api/admin/brand/${acc.id}`, { brand_name: 'Other Name' }); assert.equal(c, 409);
    [c, j] = await patch(`/api/admin/brand/${acc.id}`, { gst_verified: true, gst_legal_name: 'HARLOW AND PINE PRIVATE LIMITED', verify_note: 'Checked on GST portal' }); assert.equal(j.row.gst_verified, 1);
    [c, j] = await post(`/api/admin/brand/${acc.id}/unlock`, {}, A); assert.equal(c, 400);                                                           // reason needed
    [c, j] = await post(`/api/admin/brand/${acc.id}/unlock`, { reason: 'Trademark certificate received' }, A); assert.equal(j.row.locked_at, null);
    [c, j] = await patch(`/api/admin/brand/${acc.id}`, { brand_name: 'Harlow and Pine' }); assert.equal(c, 200);
    [c, j] = await post(`/api/admin/brand/${acc.id}/activate`, {}, A); assert.ok(j.row.locked_at); assert.equal(j.row.brand_code, 'SOT-BR-0001');      // locks again, same ID

    // ---- Free Founding Partner: brand ID without payment ----
    await patch(`/api/admin/leads/${q2.id}`, { status: 'Approved' });
    [c, j] = await post(`/api/admin/leads/${q2.id}/banner`, {}, A); const b2 = j.id;
    [c, j] = await patch(`/api/admin/banners/${b2}`, { free_partner: true }); assert.equal(c, 200);
    [c, j] = await patch(`/api/admin/banners/${b2}`, { status: 'Live', start_date: today }); assert.equal(c, 409);                                   // free partner but NOT approved yet
    [c, j] = await patch(`/api/admin/banners/${b2}`, { free_partner: true, status: 'Approved' }); assert.equal(c, 200);
    [c, j] = await get('/api/admin/payments', A); assert.equal(j.rows.length, 1);                                                                       // no payment opened for a free partner
    [c, j] = await patch(`/api/admin/banners/${b2}`, { status: 'Live', start_date: today }); assert.equal(c, 200);
    [c, j] = await get('/api/admin/banners', A); const fp = j.rows.find((r) => r.id === b2); assert.equal(fp.brand_code, 'SOT-BR-0002'); assert.equal(fp.is_founding_partner, 1); assert.equal(fp.display_status, 'Live');

    // ---- Board ----
    [c, j] = await get('/api/banners/live'); assert.equal(j.mode, 'demo'); assert.equal(j.banners.length, 2); assert.ok(j.banners.some((b) => b.founding_partner)); assert.equal(j.banners[0].placement, 'home-top');
    assert.equal(j.banners[0].views, undefined);                                                                                                         // no real numbers in demo mode

    // ---- Tracking: one source of numbers ----
    [c, j] = await get('/api/home'); assert.equal(j.mode, 'demo'); assert.equal(j.today, undefined);                                                   // demo: the site uses its own generator
    const sid = 'sess_' + crypto.randomBytes(6).toString('hex'), vid = 'vis_' + crypto.randomBytes(6).toString('hex');
    const ev = (events, extra = {}, h = UA) => post('/api/track', { session_id: sid, visitor_id: vid, utm_source: 'meta', utm_medium: 'paid_social', utm_campaign: 'food-and-beverages', events, ...extra }, h);
    [c, j] = await ev([{ type: 'visit' }, { type: 'visit' }, { type: 'impression', banner_id: b1, view_id: 'v1' }, { type: 'impression', banner_id: b1, view_id: 'v1' }, { type: 'impression', banner_id: b2, view_id: 'v1' }, { type: 'impression', banner_id: b1, view_id: 'v2' }]);
    assert.equal(j.stored, 4);                                                                                                                           // second visit and repeated impression ignored
    [c, j] = await ev([{ type: 'click', banner_id: b1 }, { type: 'click', banner_id: b1 }, { type: 'contact_click', banner_id: b2 }]); assert.equal(j.stored, 2); // click de-dupe 10 s
    // bot and team traffic are stored but never counted
    await post('/api/track', { session_id: 'botsession1', visitor_id: 'botvisitor1', events: [{ type: 'visit' }] }, { 'User-Agent': 'Googlebot/2.1' });
    await post('/api/track', { session_id: 'teamsession1', visitor_id: 'teamvisitor1', internal: true, events: [{ type: 'visit' }, { type: 'impression', banner_id: b1, view_id: 'x' }] }, UA);
    // text/plain (navigator.sendBeacon)
    let r = await fetch(base + '/api/track', { method: 'POST', headers: { 'Content-Type': 'text/plain', ...UA }, body: JSON.stringify({ session_id: 'beacon_sess', visitor_id: 'beacon_vis', events: [{ type: 'visit' }] }) });
    assert.equal((await r.json()).stored, 1);
    // switch to live (audit-logged)
    [c, j] = await post('/api/admin/mode', { mode: 'live', live_since: today }, A); assert.equal(j.settings.DATA_MODE, 'live');
    require('../src/services/stats.service').refreshToday(true);
    [c, j] = await get('/api/home?range=7'); const h = j;
    assert.equal(h.mode, 'live'); assert.equal(h.live_since, today);
    assert.equal(h.today.visits, 2);                                                                                                                     // our session + the beacon session; bot and team excluded
    assert.equal(h.today.banner_views, 3); assert.equal(h.today.clicks, 1); assert.equal(h.today.contact_clicks, 1);
    assert.ok(h.today.banner_views >= h.today.visits); assert.ok(h.today.clicks <= h.today.banner_views);
    assert.equal(h.today.click_rate, 1 / 3);                                                                                                             // clicks ÷ banner views
    assert.equal(h.series.length, 7); assert.equal(h.series[6].visits, 2); assert.ok(h.people_now >= 2);
    assert.ok(h.sources.some((x) => x.name === 'meta')); assert.ok(h.interests.some((x) => x.slug === 'food-and-beverages' && x.name === 'Food & Beverages'));
    [c, j] = await get('/api/home?range=90'); assert.equal(j.series.length, 90);
    [c, j] = await get('/api/banners/live'); const card = j.banners.find((b) => b.id === b1);
    assert.equal(card.views, 2); assert.equal(card.clicks, 1); assert.equal(card.rate, 0.5);
    assert.equal(j.banners.reduce((n, b) => n + b.views_today, 0), h.today.banner_views);                                                              // board totals = hero
    [c, j] = await get('/api/admin/numbers?range=30', A); assert.equal(j.today.visits, 2); assert.ok(j.banners.length >= 2);

    // ---- Razorpay lane (webhook) ----
    [c, j] = await patch(`/api/admin/leads/${q1.id}`, { status: 'Won' });
    const q3 = (await get('/api/admin/leads?type=quote', A))[1].rows.find((x) => x.ref === 'SOT-Q-0003');
    await patch(`/api/admin/leads/${q3.id}`, { status: 'Approved' });
    [c, j] = await post(`/api/admin/leads/${q3.id}/banner`, {}, A); const b3 = j.id;
    await patch(`/api/admin/banners/${b3}`, { amount: 120000, status: 'Approved' });
    let pay = (await get('/api/admin/payments', A))[1].rows.find((x) => x.banner_id === b3); assert.equal(pay.lane, 'razorpay'); assert.equal(pay.currency, 'INR');
    [c, j] = await post('/api/admin/payment', { banner_id: b3, lane: 'razorpay', rzp_link_id: 'plink_TEST1' }, A); assert.equal(j.row.rzp_link_id, 'plink_TEST1');
    const hook = (evt, secret = 'whsec_test') => { const raw = JSON.stringify(evt); return fetch(base + '/api/webhooks/razorpay', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': crypto.createHmac('sha256', secret).update(raw).digest('hex') }, body: raw }).then(async (x) => [x.status, await x.json()]); };
    const evt = (amount, id) => ({ event: 'payment_link.paid', payload: { payment_link: { entity: { id: 'plink_TEST1' } }, payment: { entity: { id, amount, currency: 'INR' } } } });
    [c, j] = await hook(evt(141600 * 100, 'pay_1'), 'wrong'); assert.equal(c, 401);                                                                    // bad signature
    [c, j] = await hook(evt(1000, 'pay_bad')); assert.equal(j.result, 'flagged');                                                                       // wrong amount: flagged, not paid
    pay = (await get('/api/admin/payments', A))[1].rows.find((x) => x.banner_id === b3); assert.equal(pay.status, 'pending'); assert.ok(pay.flag);
    [c, j] = await hook(evt(141600 * 100, 'pay_ok')); assert.equal(j.result, 'paid');
    [c, j] = await hook(evt(141600 * 100, 'pay_ok')); assert.equal(j.result, 'duplicate');
    [c, j] = await get('/api/admin/banners', A); assert.equal(j.rows.find((x) => x.id === b3).brand_code, 'SOT-BR-0003');

    // ---- Enquiry-only launch mode: approving sends no pay details and opens no payment; the team can still mark it paid by hand ----
    process.env.BOOKING_MODE = 'enquiry';
    [c, j] = await post('/api/enquiry', { ...enquiry, brand_name: 'Enquiry Only Co', email: 'eo@example.com' }); assert.equal(c, 200); const eRef = j.ref;
    const qE = (await get('/api/admin/leads?type=quote', A))[1].rows.find((r) => r.ref === eRef);
    await patch(`/api/admin/leads/${qE.id}`, { status: 'Approved' });
    [c, j] = await post(`/api/admin/leads/${qE.id}/banner`, {}, A); const b4 = j.id;
    [c, j] = await patch(`/api/admin/banners/${b4}`, { status: 'Approved', amount: 20000 }); assert.equal(c, 200);
    [c, j] = await get('/api/admin/payments', A); assert.ok(!j.rows.some((x) => x.banner_id === b4));                                               // no SOT-P opened
    [c, j] = await patch(`/api/admin/banners/${b4}`, { status: 'Paid', payment_ref: 'NEFT-123' }); assert.equal(c, 200); assert.ok(j.brand_code);     // paid offline → brand ID
    [c, j] = await patch(`/api/admin/banners/${b4}`, { status: 'Live', start_date: today }); assert.equal(c, 200);
    process.env.BOOKING_MODE = 'payments';

    // ---- weekly vote report ----
    [c, j] = await get('/api/votes/weekly'); assert.ok(Array.isArray(j.top)); assert.ok(j.closes_at);

    // ---- audit log ----
    [c, j] = await get('/api/admin/audit', A); const actions = j.rows.map((x) => x.action);
    for (const a of ['mode_switch', 'mark_paid', 'create_brand_code', 'unlock_name', 'stage_change', 'free_partner_on']) assert.ok(actions.includes(a), a);
    assert.ok(j.rows.some((x) => x.admin === 'admin'));
    console.log('ALL FINAL-BUILD TESTS PASSED');
  } catch (e) { console.error('TEST FAILED', e); process.exitCode = 1; } finally { s.close(); }
});
