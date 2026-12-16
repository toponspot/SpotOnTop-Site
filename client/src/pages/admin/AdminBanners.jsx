import { useCallback, useEffect, useState } from 'react';
import { adminGet, adminSend, serverUrl } from '../../services/adminApi';

const STAGES = ['In review', 'Changes requested', 'Approved', 'Paid', 'Live', 'Rejected', 'Ended'];
const stageClass = (status) => `s-${String(status).replace(/ /g, '-')}`;

function BannerDrawer({ banner, data, onClose, onChanged }) {
  const b = banner;
  const pending = b.pending;
  const [amount, setAmount] = useState(b.amount);
  const [start, setStart] = useState(b.start_date || '');
  const [payRef, setPayRef] = useState(b.payment_ref || '');
  const [note, setNote] = useState(b.review_notes || '');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [end, setEnd] = useState(b.end_date || '');
  const fields = () => ({ amount, start_date: start, payment_ref: payRef, review_notes: note });
  const act = async (body) => {
    try {
      setError('');
      const r = await adminSend(`/api/admin/banners/${b.id}`, 'PATCH', body);
      if (r.brand_code) setInfo(`Paid: ${r.payment_ref} · invoice ${r.invoice_no} · brand ID ${r.brand_code} (names locked).`);
      onChanged(b.id); // reload and keep this banner open
    } catch (err) {
      setError(err.status === 409 ? 'A banner can go live only when it is approved AND (paid OR a free Founding Partner).' : err.message);
    }
  };
  const placement = (data.placements[b.placement] || [b.placement])[0];
  const row = (label, value) => (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  );
  return (
    <aside className="dr open" aria-label={`Banner ${b.ref}`}>
      <button type="button" style={{ float: 'right' }} onClick={onClose}>Close</button>
      <h2>{b.brand_name}</h2>
      <div className="demo">{b.ref} · {b.company}{b.is_demo ? ' · demo' : ''}</div>
      {b.image && <img className="thumb" src={serverUrl(b.image)} alt="" />}
      {b.logo && <img className="thumb" style={{ maxHeight: 70, width: 'auto' }} src={serverUrl(b.logo)} alt="" />}
      <dl>
        {row('Pitch', b.pitch)}
        {row('Contact', <>{b.contact_name}<br />{b.email} · {b.phone}</>)}
        {row('Website', b.website || '-')}
        {row('Placement', `${placement} · ${b.months} months`)}
        {row('Dates', `${b.start_date || 'not set'} to ${b.end_date || '-'}`)}
        {row('Payment', `${b.payment_status}${b.payment_ref ? ` · ${b.payment_ref}` : ''}`)}
        {row('Brand ID', b.brand_code ? `${b.brand_code}${b.locked_at ? ' · names locked' : ''}` : 'not yet (given at payment or Founding Partner activation)')}
        {row('On the site', b.display_status || '-')}
        {row('Source', b.utm_source || 'direct')}
      </dl>
      {pending && (
        <div className="pend">
          <b>Edit waiting for review</b><br />
          {pending.pitch && <>New pitch: {pending.pitch}<br /></>}
          {pending.email && <>New email: {pending.email}<br /></>}
          {pending.image_file && <>New image uploaded<br /></>}
          <div className="row2">
            <button type="button" className="pri" onClick={() => act({ apply_pending: true })}>Approve edit</button>
            <button type="button" onClick={() => act({ discard_pending: true })}>Discard</button>
          </div>
        </div>
      )}
      <label htmlFor="am">Amount (₹, before GST)</label>
      <input id="am" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <label htmlFor="sd">Start date</label>
      <input id="sd" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
      <label htmlFor="ed">End date</label>
      <input id="ed" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
      <div className="row2"><button type="button" onClick={() => act({ end_date: end })}>Save end date</button></div>
      <label>Founding Partner (free, no payment)</label>
      <div className="row2">
        <button type="button" className={b.is_free_partner ? 'pri' : ''} onClick={() => act({ free_partner: !b.is_free_partner })}>
          {b.is_free_partner ? 'Founding Partner: on' : 'Activate as Founding Partner'}
        </button>
      </div>
      <div className="demo">Turning it on creates the brand ID and locks the names without a payment.</div>
      <label htmlFor="pr">Payment reference (UTR / UPI id)</label>
      <input id="pr" value={payRef} onChange={(e) => setPayRef(e.target.value)} />
      <label htmlFor="nt">Note to brand (used in emails)</label>
      <textarea id="nt" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="row2"><button type="button" onClick={() => act(fields())}>Save fields</button></div>
      <label>Move to stage</label>
      <div className="row2">
        {STAGES.map((s) => (
          <button key={s} type="button" className={b.status === s ? 'pri' : ''} onClick={() => act({ ...fields(), status: s })}>{s}</button>
        ))}
      </div>
      {error && <p className="err">{error}</p>}
      {info && <p style={{ color: 'var(--ok)' }}>{info}</p>}
      <div className="demo">Go-live rule: Live only when approved AND (paid OR Founding Partner). Approved opens payment SOT-P and emails how to pay (UPI below the threshold, a Razorpay link above it).</div>
      <div className="demo">Approved sends the payment-details email. Paid sends a receipt. Live sends the go-live email. Changes requested and Rejected send your note.</div>
    </aside>
  );
}

/** Submitted banners: review, set the amount, mark Paid by hand, set Live. */
export function AdminBanners() {
  const [status, setStatus] = useState('');
  const [data, setData] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(
    () => adminGet(`/api/admin/banners${status ? `?status=${encodeURIComponent(status)}` : ''}`).then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message)),
    [status],
  );
  useEffect(() => { load(); }, [load]);

  const statuses = data?.statuses ?? [];
  const countOf = (s) => data?.counts.find((x) => x.status === s)?.c ?? 0;
  const open = data?.rows.find((r) => r.id === openId);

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
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Stage">
          <option value="">All stages</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="demo">Flow: Submitted → In review → Approved (payment mail) → Paid (or Founding Partner) → Live. Paid creates the brand ID.</span>
      </div>
      <table>
        <thead>
          <tr><th>Ref</th><th>Brand</th><th>Placement</th><th>Amount</th><th>Payment</th><th>Stage</th><th>On site</th><th>Dates</th></tr>
        </thead>
        <tbody>
          {(data?.rows ?? []).map((b) => (
            <tr key={b.id} className="r" onClick={() => setOpenId(b.id)}>
              <td>{b.ref}</td>
              <td>
                <b>{b.brand_name}</b><br /><span className="demo">{b.company}</span>
                {b.pending ? <> <span className="pill s-Submitted">edit waiting</span></> : null}
                {b.is_free_partner ? <> <span className="pill s-Approved">Founding Partner</span></> : null}
                {b.brand_code ? <div className="demo">{b.brand_code}</div> : null}
              </td>
              <td>{(data.placements[b.placement] || [b.placement])[0]}<br /><span className="demo">{b.months} mo</span></td>
              <td>₹{Number(b.amount).toLocaleString('en-IN')}</td>
              <td>{b.payment_status}</td>
              <td><span className={`pill ${stageClass(b.status)}`}>{b.status}</span></td>
              <td>{b.display_status ? <span className={`pill ${stageClass(b.display_status === 'Scheduled' ? 'In review' : b.display_status)}`}>{b.display_status}</span> : '-'}</td>
              <td>{b.start_date || '-'}<div className="demo">{b.end_date ? `to ${b.end_date}` : b.created_at.slice(0, 10)}</div></td>
            </tr>
          ))}
        </tbody>
      </table>
      {data && data.rows.length === 0 && <div className="empty">No banners yet. To see sample data, run <code>cd server &amp;&amp; npm run seed:demo</code>.</div>}
      {open && <BannerDrawer key={`${open.id}-${open.updated_at}`} banner={open} data={data} onClose={() => setOpenId(null)} onChanged={load} />}
    </main>
  );
}
