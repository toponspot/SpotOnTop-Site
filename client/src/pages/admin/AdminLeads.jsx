import { useCallback, useEffect, useState } from 'react';
import { adminGet, adminSend, serverUrl } from '../../services/adminApi';
import { catalogByCode } from '../../utils/catalog';

const COUNTRY = { IN: 'India', US: 'USA', OT: 'Other' };
const catName = (code) => catalogByCode(code)?.name || code || '';

const money = (currency, n) => (currency === 'USD' ? '$' : '₹') + Number(n || 0).toLocaleString(currency === 'USD' ? 'en-US' : 'en-IN');
const months = (n) => `${n} ${Number(n) === 1 ? 'month' : 'months'}`;
const stageClass = (status) => `s-${String(status).replace(/ /g, '-')}`;

function LeadDrawer({ lead, statuses, onClose, onSaved }) {
  const [stage, setStage] = useState(lead.status);
  const [owner, setOwner] = useState(lead.owner || '');
  const [notes, setNotes] = useState(lead.notes || '');
  const [error, setError] = useState('');
  const [created, setCreated] = useState('');
  const createBanner = async () => {
    try {
      const r = await adminSend(`/api/admin/leads/${lead.id}/banner`, 'POST', {});
      setCreated(`Banner ${r.ref} created (In review). The brand got its private link to add the pitch and image.`);
    } catch (err) {
      setError(err.status === 409 ? 'Move the enquiry to Approved first, or the banner already exists.' : err.message);
    }
  };
  let extras = 'none';
  try {
    extras = JSON.parse(lead.extras || '[]').join(', ') || 'none';
  } catch {
    /* keep "none" */
  }
  const save = async () => {
    try {
      await adminSend(`/api/admin/leads/${lead.id}`, 'PATCH', { status: stage, owner, notes });
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };
  const row = (label, value) => (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  );
  return (
    <aside className="dr open" aria-label={`Lead ${lead.ref}`}>
      <button type="button" style={{ float: 'right' }} onClick={onClose}>Close</button>
      <h2>{lead.ref}</h2>
      <div className="demo">{lead.is_demo ? 'Demo record · ' : ''}{new Date(lead.created_at).toLocaleString('en-IN')}</div>
      <dl>
        {row('Name', lead.name)}
        {row('Email', <a style={{ color: 'var(--y)' }} href={`mailto:${lead.email}`}>{lead.email}</a>)}
        {row('Phone', lead.phone)}
        {row('Company', lead.company)}
        {row('Role', lead.role)}
        {lead.type === 'quote' && lead.origin === 'book_popup' && (
          <>
            {row('From', 'Book a spot popup (no price shown)')}
            {row('Brand', lead.brand_name)}
            {row('Catalog', [catName(lead.catalog_main), catName(lead.catalog_second)].filter(Boolean).join(' · '))}
            {row('GST number', lead.gstin || 'not given')}
            {row('Country', COUNTRY[lead.country] || lead.country)}
            {row('Website', lead.website || '-')}
            {row('Placement', `${lead.placement} · ${months(lead.duration_months)}`)}
            {row('Audience', lead.audience)}
            {row('Banner', lead.banner_mode === 'custom' ? 'Design it for me' : lead.banner_file ? <a style={{ color: 'var(--y)' }} href={serverUrl(`/uploads/${lead.banner_file}`)} target="_blank" rel="noreferrer">Uploaded image</a> : 'Upload (not sent yet)')}
          </>
        )}
        {lead.type === 'contact' && row('Message', <span style={{ whiteSpace: 'pre-wrap' }}>{lead.message}</span>)}
        {lead.type === 'quote' && lead.origin !== 'book_popup' && (
          <>
            {row('Brand', lead.brand_name)}
            {row('Placement', `${lead.placement} · ${months(lead.duration_months)}`)}
            {row('Audience', lead.audience)}
            {row('Extras', extras)}
            {row('Subtotal', money(lead.currency, lead.subtotal))}
            {row('Discount', money(lead.currency, lead.discount))}
            {row('GST', money(lead.currency, lead.gst))}
            {row('Total', <b>{money(lead.currency, lead.total)}</b>)}
            {row('Founding rate', lead.founding_rate ? 'Yes' : 'No')}
            {row('Message', lead.message)}
          </>
        )}
        {row('Source', `${lead.utm_source || 'direct'} / ${lead.utm_medium || ''} / ${lead.utm_campaign || ''}`)}
        {row('Page', lead.page)}
        {row('Consent', lead.consent_at)}
      </dl>
      <label htmlFor="f_s">Stage</label>
      <select id="f_s" value={stage} onChange={(e) => setStage(e.target.value)}>
        {statuses.map((s) => <option key={s}>{s}</option>)}
      </select>
      <label htmlFor="f_o">Owner</label>
      <input id="f_o" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Who follows up?" />
      <label htmlFor="f_n">Notes</label>
      <textarea id="f_n" value={notes} onChange={(e) => setNotes(e.target.value)} />
      {error && <p className="err">{error}</p>}
      <p><button type="button" className="pri" onClick={save}>Save</button></p>
      {lead.type === 'quote' && (
        <>
          <p><button type="button" onClick={createBanner} disabled={!['Approved', 'Won'].includes(lead.status)}>Create banner</button></p>
          <div className="demo">Creates the banner (SOT-B) from this enquiry once it is Approved. Then review it in Banners.</div>
          {created && <p style={{ color: 'var(--ok)' }}>{created}</p>}
        </>
      )}
    </aside>
  );
}

/** Quote requests and waitlist signups: stage tiles, search, stage filter, record drawer. */
export function AdminLeads() {
  const [type, setType] = useState('quote');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const params = new URLSearchParams({ type, q: query, status });
    return adminGet(`/api/admin/leads?${params}`).then((d) => { setData(d); setError(''); }).catch((err) => setError(err.message));
  }, [type, query, status]);

  useEffect(() => {
    const id = window.setTimeout(load, query ? 250 : 0); // wait a moment while typing in the search box
    return () => window.clearTimeout(id);
  }, [load, query]);

  const statuses = data?.statuses ?? [];
  const countOf = (s) => data?.counts.find((x) => x.status === s)?.c ?? 0;

  return (
    <main>
      {error && <p className="err">{error}</p>}
      <div className="tiles">
        {statuses.map((s) => (
          <div key={s} className={`tile${status === s ? ' on' : ''}`} onClick={() => setStatus(status === s ? '' : s)}>
            <small>{s}</small>
            <strong>{countOf(s)}</strong>
          </div>
        ))}
      </div>
      <div className="bar">
        <span className="tabs">
          <button type="button" className={type === 'quote' ? 'on' : ''} onClick={() => setType('quote')}>Quote requests</button>{' '}
          <button type="button" className={type === 'waitlist' ? 'on' : ''} onClick={() => setType('waitlist')}>Waitlist</button>{' '}
          <button type="button" className={type === 'contact' ? 'on' : ''} onClick={() => setType('contact')}>Contact Us</button>
        </span>
        <input className="q" placeholder="Search name, email, company, ref" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Stage">
          <option value="">All stages</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <table>
        <thead>
          <tr><th>Ref</th><th>Contact</th><th>Request</th><th>Catalog · GST · country</th><th>Total</th><th>Source</th><th>Stage</th><th>Date</th></tr>
        </thead>
        <tbody>
          {(data?.rows ?? []).map((l) => (
            <tr key={l.id} className="r" onClick={() => setOpen(l)}>
              <td><b>{l.ref}</b>{l.is_demo ? <div className="demo">demo</div> : null}</td>
              <td>{l.name}<div className="demo">{l.email}</div></td>
              <td>
                {type === 'quote' ? `${l.placement} · ${months(l.duration_months)}` : type === 'contact' ? (l.message || '').slice(0, 60) : l.role}
                <div className="demo">{type === 'quote' ? `${l.audience}${l.origin === 'book_popup' ? ' · Book a spot' : ''}` : l.company}</div>
              </td>
              <td>{catName(l.catalog_main) || '-'}<div className="demo">{[l.gstin, COUNTRY[l.country]].filter(Boolean).join(' · ')}</div></td>
              <td>{type === 'quote' && l.total ? money(l.currency, l.total) : '-'}</td>
              <td>{l.utm_source || 'direct'}<div className="demo">{l.utm_campaign}</div></td>
              <td><span className={`pill ${stageClass(l.status)}`}>{l.status}</span></td>
              <td>{new Date(l.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {data && data.rows.length === 0 && <div className="empty">No records yet. To see sample data, run <code>cd server &amp;&amp; npm run seed:demo</code>.</div>}
      {open && (
        <LeadDrawer
          key={open.id}
          lead={open}
          statuses={statuses}
          onClose={() => setOpen(null)}
          onSaved={() => { setOpen(null); load(); }}
        />
      )}
    </main>
  );
}
