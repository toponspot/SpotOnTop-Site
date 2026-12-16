import { useCallback, useEffect, useState } from 'react';
import { adminGet, adminSend } from '../../services/adminApi';

const n = (v) => Number(v || 0).toLocaleString('en-IN');
const pct = (v) => `${((v || 0) * 100).toFixed(1)}%`;

/** Numbers: today / 7 / 30 / 90 days, per banner, source and interest; DATA_MODE and LIVE_SINCE with the switch (spec section 16). */
export function AdminNumbers() {
  const [range, setRange] = useState(7);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [since, setSince] = useState('');
  const [threshold, setThreshold] = useState('');
  const load = useCallback(() => adminGet(`/api/admin/numbers?range=${range}`).then((d) => { setData(d); setError(''); setThreshold(d.settings.PAYMENT_THRESHOLD_INR); }).catch((e) => setError(e.message)), [range]);
  useEffect(() => { load(); }, [load]);
  const mode = data?.settings?.DATA_MODE ?? 'demo';
  const switchMode = async (to) => {
    const msg = to === 'live'
      ? 'Switch the site to LIVE numbers? Demo tags disappear and only real visits, views and clicks are shown. This is audit-logged.'
      : 'Switch the site back to DEMO numbers? The "Sample data · demo" figures come back. This is audit-logged.';
    if (!window.confirm(msg)) return;
    try { await adminSend('/api/admin/mode', 'POST', { mode: to, live_since: since }); load(); } catch (e) { setError(e.message); }
  };
  const saveThreshold = async () => { try { await adminSend('/api/admin/settings', 'POST', { PAYMENT_THRESHOLD_INR: threshold }); load(); } catch (e) { setError(e.message); } };
  const t = data?.today;
  const sum = (k) => (data?.series ?? []).reduce((a, d) => a + (d[k] || 0), 0);
  return (
    <main>
      {error && <p className="err">{error}</p>}
      <div className="bar">
        <span className="tabs">{[7, 30, 90].map((r) => <button key={r} type="button" className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r} days</button>)}</span>
        <span className="demo">Real numbers from daily_stats (bots and team traffic excluded), shown here whatever the site mode.</span>
      </div>
      <div className="tiles">
        <div className="tile"><small>Visits today</small><strong>{n(t?.visits)}</strong></div>
        <div className="tile"><small>Banner views today</small><strong>{n(t?.banner_views)}</strong></div>
        <div className="tile"><small>Clicks today</small><strong>{n(t?.clicks)}</strong></div>
        <div className="tile"><small>Contact clicks today</small><strong>{n(t?.contact_clicks)}</strong></div>
        <div className="tile"><small>Click rate today</small><strong>{pct(t?.click_rate)}</strong></div>
        <div className="tile"><small>People now</small><strong>{n(data?.people_now)}</strong></div>
        <div className="tile"><small>Visits · {range} days</small><strong>{n(sum('visits'))}</strong></div>
        <div className="tile"><small>Banner views · {range} days</small><strong>{n(sum('banner_views'))}</strong></div>
      </div>
      <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
        <table><thead><tr><th>Source</th><th>Visits</th><th>%</th></tr></thead><tbody>{(data?.sources ?? []).map((s) => <tr key={s.name}><td>{s.name}</td><td>{n(s.visits)}</td><td>{s.pct}%</td></tr>)}</tbody></table>
        <table><thead><tr><th>Interest (catalog)</th><th>Visits</th><th>%</th></tr></thead><tbody>{(data?.interests ?? []).map((s) => <tr key={s.slug}><td>{s.name}</td><td>{n(s.visits)}</td><td>{s.pct}%</td></tr>)}</tbody></table>
        <table><thead><tr><th>Country / device</th><th>Visits</th><th>%</th></tr></thead><tbody>{[...(data?.countries ?? []).map((c) => ({ k: c.code, ...c })), ...(data?.devices ?? []).map((d) => ({ k: d.name, ...d }))].map((s) => <tr key={s.k}><td>{s.k}</td><td>{n(s.visits)}</td><td>{s.pct}%</td></tr>)}</tbody></table>
      </div>
      <h3 style={{ marginTop: 22 }}>Per banner · last {range} days</h3>
      <table><thead><tr><th>Banner</th><th>Views</th><th>Clicks</th><th>Contact clicks</th><th>Click rate</th></tr></thead>
        <tbody>{(data?.banners ?? []).map((b) => <tr key={b.id}><td>{b.ref}<div className="demo">{b.brand_name}</div></td><td>{n(b.views)}</td><td>{n(b.clicks)}</td><td>{n(b.contact_clicks)}</td><td>{pct(b.rate)}</td></tr>)}</tbody></table>
      {data && !data.banners?.length && <div className="empty">No banner numbers yet.</div>}

      <h3 style={{ marginTop: 22 }}>Site mode</h3>
      <div className="bar">
        <span className={`pill ${mode === 'live' ? 's-Live' : 's-Submitted'}`}>DATA_MODE = {mode}</span>
        <span className="demo">LIVE_SINCE = {data?.settings?.LIVE_SINCE || 'not set'}</span>
        {mode === 'demo' ? (
          <>
            <input type="date" value={since} onChange={(e) => setSince(e.target.value)} aria-label="Live since" />
            <button type="button" className="pri" onClick={() => switchMode('live')}>Switch to live</button>
          </>
        ) : <button type="button" onClick={() => switchMode('demo')}>Switch back to demo</button>}
      </div>
      <div className="demo">Test live mode on a staging copy at least two days before going live. Never mix demo and real numbers.</div>
      <h3 style={{ marginTop: 22 }}>Payment threshold</h3>
      <div className="bar">
        <span className="demo">₹</span><input type="number" value={threshold} onChange={(e) => setThreshold(e.target.value)} aria-label="Payment threshold in rupees" />
        <button type="button" onClick={saveThreshold}>Save</button>
        <span className="demo">Total incl. GST. Below = UPI lane, at or above = Razorpay link. Keep PAYMENT_THRESHOLD_INR in src/content/pageContent.js the same.</span>
      </div>
    </main>
  );
}

/** Audit log: read-only list of locks, payments, stage changes and mode switches. */
export function AdminAudit() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { adminGet('/api/admin/audit').then((d) => setRows(d.rows)).catch((e) => setError(e.message)); }, []);
  return (
    <main>
      {error && <p className="err">{error}</p>}
      <table><thead><tr><th>When</th><th>Who</th><th>Action</th><th>What</th><th>Detail</th></tr></thead>
        <tbody>{(rows ?? []).map((r) => <tr key={r.id}><td>{new Date(r.ts).toLocaleString('en-IN')}</td><td>{r.admin}</td><td>{r.action}</td><td>{r.entity} {r.entity_ref}</td><td>{r.detail}</td></tr>)}</tbody></table>
      {rows && !rows.length && <div className="empty">Nothing logged yet.</div>}
    </main>
  );
}
