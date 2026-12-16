import { useCallback, useEffect, useState } from 'react';
import { adminGet, adminSend } from '../../services/adminApi';

const money = (cur, n) => (cur === 'USD' ? '$' : '₹') + Number(n || 0).toLocaleString(cur === 'USD' ? 'en-US' : 'en-IN');

function PaymentDrawer({ p, onClose, onChanged }) {
  const [utr, setUtr] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState(p.amount);
  const [tds, setTds] = useState('');
  const [link, setLink] = useState(p.rzp_link_id || '');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const call = async (fn) => { try { setError(''); const r = await fn(); if (r?.brand_code) setInfo(`Marked paid · invoice ${r.payment.invoice_no} · brand ID ${r.brand_code}`); onChanged(); } catch (err) { setError(err.message); } };
  return (
    <aside className="dr open" aria-label={`Payment ${p.ref}`}>
      <button type="button" style={{ float: 'right' }} onClick={onClose}>Close</button>
      <h2>{p.ref}</h2>
      <div className="demo">{p.banner_ref} · {p.brand_name} · {p.lane === 'upi' ? 'Lane A · UPI' : 'Lane B · Razorpay link'}</div>
      <dl>
        <dt>Amount</dt><dd>{money(p.currency, p.amount)} (GST {money(p.currency, p.gst_amount)})</dd>
        <dt>Status</dt><dd>{p.status}{p.flag ? ` · ${p.flag}` : ''}</dd>
        <dt>Invoice</dt><dd>{p.invoice_no || '-'}</dd>
        <dt>UTR / payment id</dt><dd>{p.upi_utr || p.rzp_payment_id || '-'}</dd>
        <dt>Received</dt><dd>{p.amount_received != null ? money(p.currency, p.amount_received) : '-'}{p.tds_note ? ` · ${p.tds_note}` : ''}</dd>
        <dt>Brand ID</dt><dd>{p.brand_code || '-'}</dd>
      </dl>
      {p.status === 'pending' && (
        <>
          {p.lane === 'razorpay' && (
            <>
              <label>Razorpay payment link id (plink_…)</label>
              <input value={link} onChange={(e) => setLink(e.target.value)} />
              <div className="row2"><button type="button" onClick={() => call(() => adminSend('/api/admin/payment', 'POST', { banner_id: p.banner_id, lane: 'razorpay', rzp_link_id: link }))}>Save link id</button></div>
              <div className="demo">With RAZORPAY_WEBHOOK_SECRET set, the webhook marks it paid automatically after checking the amount.</div>
            </>
          )}
          <label>UTR (bank reference){p.lane === 'upi' ? ' · required' : ''}</label><input value={utr} onChange={(e) => setUtr(e.target.value)} />
          <label>Date received</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <label>Amount received (after any TDS)</label><input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <label>TDS note (optional)</label><input value={tds} onChange={(e) => setTds(e.target.value)} placeholder="e.g. 2% TDS deducted, certificate awaited" />
          <div className="row2"><button type="button" className="pri" onClick={() => call(() => adminSend(`/api/admin/payment/${p.id}/paid`, 'POST', { utr, date, amount, tds_note: tds }))}>Mark paid</button></div>
          <div className="demo">Mark paid creates the invoice number and the brand ID SOT-BR, locks the names and emails the advertiser.</div>
        </>
      )}
      {p.status === 'paid' && (
        <>
          <label>Mark refunded (the refund itself is made in the bank / Razorpay)</label>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason" />
          <div className="row2"><button type="button" onClick={() => call(() => adminSend(`/api/admin/payment/${p.id}/refunded`, 'POST', { reason }))}>Mark refunded</button></div>
          <div className="demo">Then move the banner to Ended or Rejected in Banners.</div>
        </>
      )}
      {error && <p className="err">{error}</p>}
      {info && <p style={{ color: 'var(--ok)' }}>{info}</p>}
    </aside>
  );
}

/** Payments SOT-P: list, Mark paid (UTR, date, amount), lane and status, CSV (spec section 16). */
export function AdminPayments({ onCsv }) {
  const [status, setStatus] = useState('');
  const [data, setData] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => adminGet(`/api/admin/payments${status ? `?status=${status}` : ''}`).then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message)), [status]);
  useEffect(() => { load(); }, [load]);
  const rows = data?.rows ?? [];
  const open = rows.find((r) => r.id === openId);
  return (
    <main>
      {error && <p className="err">{error}</p>}
      <div className="bar">
        <span className="tabs">
          {['', 'pending', 'paid', 'refunded', 'failed'].map((s) => <button key={s || 'all'} type="button" className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>{s || 'All'}</button>)}
        </span>
        <button type="button" onClick={onCsv}>Export CSV</button>
        <span className="demo">Threshold: ₹{Number(data?.threshold ?? 50000).toLocaleString('en-IN')} incl. GST. Below = UPI (team marks paid). At or above = Razorpay link.</span>
      </div>
      <table>
        <thead><tr><th>Ref</th><th>Banner · brand</th><th>Lane</th><th>Amount</th><th>Status</th><th>Invoice</th><th>Paid</th></tr></thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className="r" onClick={() => setOpenId(p.id)}>
              <td><b>{p.ref}</b></td>
              <td>{p.banner_ref}<div className="demo">{p.brand_name}{p.brand_code ? ` · ${p.brand_code}` : ''}</div></td>
              <td>{p.lane === 'upi' ? 'UPI' : 'Razorpay'}</td>
              <td>{money(p.currency, p.amount)}</td>
              <td><span className={`pill ${p.status === 'paid' ? 's-Paid' : p.status === 'refunded' ? 's-Ended' : 's-Submitted'}`}>{p.status}</span>{p.flag ? <div className="demo" style={{ color: 'var(--rd)' }}>{p.flag}</div> : null}</td>
              <td>{p.invoice_no || '-'}</td>
              <td>{p.paid_at ? p.paid_at.slice(0, 10) : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {data && rows.length === 0 && <div className="empty">No payments yet. A payment opens when a banner is moved to Approved.</div>}
      {open && <PaymentDrawer key={`${open.id}-${open.updated_at}`} p={open} onClose={() => setOpenId(null)} onChanged={load} />}
    </main>
  );
}
