import { useCallback, useEffect, useState } from 'react';
import { adminGet, adminSend } from '../../services/adminApi';

const COUNTRY = { IN: 'India', US: 'USA', OT: 'Other' };

function AccountDrawer({ row, catalog, onClose, onChanged }) {
  const [f, setF] = useState({ ...row });
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const locked = Boolean(row.locked_at);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const call = async (fn) => { try { setError(''); await fn(); onChanged(); } catch (err) { setError(err.status === 409 ? 'Locked. Unlock first (with a reason).' : err.message); } };
  const save = () => call(() => adminSend(`/api/admin/brand/${row.id}`, 'PATCH', {
    ...(locked ? {} : { brand_name: f.brand_name, company_name: f.company_name, gstin: f.gstin || '', catalog_main: f.catalog_main || '', catalog_second: f.catalog_second || '' }),
    gst_legal_name: f.gst_legal_name || '', gst_trade_name: f.gst_trade_name || '', gst_verified: Boolean(f.gst_verified), verify_note: f.verify_note || '',
    country: f.country, website: f.website || '', contact_name: f.contact_name || '', contact_email: f.contact_email || '', contact_phone: f.contact_phone || '',
  }));
  const catSelect = (k) => (
    <select value={f[k] || ''} onChange={set(k)} disabled={locked}>
      <option value="">-</option>
      {catalog.map((c) => <option key={c.code} value={c.code}>{c.code} · {c.name}</option>)}
    </select>
  );
  return (
    <aside className="dr open" aria-label={`Brand ${row.brand_name}`}>
      <button type="button" style={{ float: 'right' }} onClick={onClose}>Close</button>
      <h2>{row.brand_name}</h2>
      <div className="demo">{row.brand_code || 'No brand ID yet (draft)'} · {locked ? `names locked ${row.locked_at.slice(0, 10)}` : 'unlocked'}{row.is_founding_partner ? ' · Founding Partner' : ''}{row.is_demo ? ' · demo' : ''}</div>
      <label>Brand name {locked && '(locked)'}</label><input value={f.brand_name || ''} onChange={set('brand_name')} disabled={locked} />
      <label>Company name (legal) {locked && '(locked)'}</label><input value={f.company_name || ''} onChange={set('company_name')} disabled={locked} />
      <label>GSTIN {locked && '(locked)'}</label><input value={f.gstin || ''} onChange={(e) => setF({ ...f, gstin: e.target.value.toUpperCase() })} disabled={locked} maxLength={15} />
      <label>Catalog {locked && '(locked)'}</label>{catSelect('catalog_main')}
      <label>Second catalog</label>{catSelect('catalog_second')}
      <label>GST legal name (from the government GST portal)</label><input value={f.gst_legal_name || ''} onChange={set('gst_legal_name')} />
      <label>GST trade name</label><input value={f.gst_trade_name || ''} onChange={set('gst_trade_name')} />
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={Boolean(f.gst_verified)} onChange={set('gst_verified')} /> GST verified (checked on the portal)</label>
      <label>Verify note</label><input value={f.verify_note || ''} onChange={set('verify_note')} placeholder="e.g. Checked on GST portal 18 Dec · or: No GST, website + registration doc" />
      <label>Country</label><select value={f.country || 'IN'} onChange={set('country')}>{Object.entries(COUNTRY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <label>Website</label><input value={f.website || ''} onChange={set('website')} />
      <label>Contact name · email · phone</label>
      <input value={f.contact_name || ''} onChange={set('contact_name')} placeholder="Name" />
      <input value={f.contact_email || ''} onChange={set('contact_email')} placeholder="Email" style={{ marginTop: 6 }} />
      <input value={f.contact_phone || ''} onChange={set('contact_phone')} placeholder="Phone" style={{ marginTop: 6 }} />
      <div className="row2" style={{ marginTop: 12 }}><button type="button" className="pri" onClick={save}>Save</button></div>
      {!row.brand_code && (
        <div className="row2">
          <button type="button" onClick={() => call(() => adminSend(`/api/admin/brand/${row.id}/activate`, 'POST', { founding: true }))}>Activate as Founding Partner (free)</button>
        </div>
      )}
      {locked ? (
        <>
          <label>Unlock names (needs a reason, audit-logged)</label>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Trademark certificate received" />
          <div className="row2"><button type="button" onClick={() => call(() => adminSend(`/api/admin/brand/${row.id}/unlock`, 'POST', { reason }))}>Unlock</button></div>
        </>
      ) : row.brand_code ? (
        <div className="row2"><button type="button" onClick={() => call(() => adminSend(`/api/admin/brand/${row.id}/activate`, 'POST', {}))}>Lock names again</button></div>
      ) : null}
      {error && <p className="err">{error}</p>}
      <div className="demo">The brand ID (SOT-BR) is created when the brand pays, or when it is activated as a free Founding Partner. Brand name, company name, GSTIN and catalog then lock.</div>
    </aside>
  );
}

/** Advertiser brands: brand ID, GSTIN, GST legal / trade name, GST verified, verify note, lock badge, Unlock (spec section 16). */
export function AdminBrandIds() {
  const [q, setQ] = useState('');
  const [data, setData] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => adminGet(`/api/admin/brand-accounts?q=${encodeURIComponent(q)}`).then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message)), [q]);
  useEffect(() => { const id = window.setTimeout(load, q ? 250 : 0); return () => window.clearTimeout(id); }, [load, q]);
  const rows = data?.rows ?? [];
  const cat = (code) => data?.catalog.find((c) => c.code === code)?.name || '';
  const open = rows.find((r) => r.id === openId);
  return (
    <main>
      {error && <p className="err">{error}</p>}
      <div className="tiles">
        <div className="tile"><small>Brands</small><strong>{rows.length}</strong></div>
        <div className="tile"><small>With brand ID</small><strong>{rows.filter((r) => r.brand_code).length}</strong></div>
        <div className="tile"><small>Founding Partners</small><strong>{rows.filter((r) => r.is_founding_partner).length}</strong></div>
        <div className="tile"><small>GST verified</small><strong>{rows.filter((r) => r.gst_verified).length}</strong></div>
      </div>
      <div className="bar">
        <input className="q" placeholder="Search brand, company, ID, GSTIN, email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        <span className="demo">A draft brand is made from each Book-a-spot enquiry. Brand IDs are given at payment or Founding Partner activation.</span>
      </div>
      <table>
        <thead><tr><th>Brand ID</th><th>Brand · company</th><th>Catalog</th><th>GSTIN</th><th>Country</th><th>Lock</th><th>Banners</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="r" onClick={() => setOpenId(r.id)}>
              <td><b>{r.brand_code || '-'}</b>{r.is_founding_partner ? <div className="demo">Founding Partner</div> : null}</td>
              <td>{r.brand_name}<div className="demo">{r.company_name}</div></td>
              <td>{cat(r.catalog_main) || '-'}</td>
              <td>{r.gstin || '-'}<div className="demo">{r.gst_verified ? 'verified' : r.gstin ? 'not checked' : ''}</div></td>
              <td>{COUNTRY[r.country] || r.country}</td>
              <td>{r.locked_at ? <span className="pill s-Approved">locked</span> : <span className="pill">open</span>}</td>
              <td>{r.banners}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {data && rows.length === 0 && <div className="empty">No brands yet. They appear when someone sends a Book-a-spot enquiry.</div>}
      {open && <AccountDrawer key={`${open.id}-${open.updated_at}`} row={open} catalog={data.catalog} onClose={() => setOpenId(null)} onChanged={load} />}
    </main>
  );
}
