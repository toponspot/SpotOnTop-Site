import { useCallback, useEffect, useState } from 'react';
import { adminGet, adminSend } from '../../services/adminApi';

function BrandDrawer({ brand, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: brand?.name ?? '',
    hook: brand?.hook ?? '',
    category: brand?.category ?? '',
    city: brand?.city ?? '',
    status: brand?.status ?? 'active',
    demo: brand ? (brand.is_demo ? '1' : '0') : '1',
  });
  const [error, setError] = useState('');
  const set = (key) => (event) => setForm((cur) => ({ ...cur, [key]: event.target.value }));
  const save = async () => {
    if (!form.name.trim()) return setError('Brand name is required.');
    try {
      await adminSend('/api/admin/brands', 'POST', { id: brand?.id, ...form, is_demo: form.demo === '1' });
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <aside className="dr open" aria-label={brand ? brand.name : 'Add brand'}>
      <button type="button" style={{ float: 'right' }} onClick={onClose}>Close</button>
      <h2>{brand ? brand.name : 'Add brand'}</h2>
      <div className="demo">{brand ? brand.id : 'Appears in the vote as soon as it is saved.'}</div>
      <label htmlFor="bn">Brand name</label>
      <input id="bn" value={form.name} onChange={set('name')} readOnly={Boolean(brand)} />
      <label htmlFor="bh">Hook line (short)</label>
      <input id="bh" value={form.hook} onChange={set('hook')} maxLength={120} />
      <label htmlFor="bc">Category</label>
      <input id="bc" value={form.category} onChange={set('category')} />
      <label htmlFor="by">City</label>
      <input id="by" value={form.city} onChange={set('city')} />
      <label htmlFor="bs">Status</label>
      <select id="bs" value={form.status} onChange={set('status')}>
        <option value="active">Active (shown in the vote)</option>
        <option value="hidden">Hidden</option>
      </select>
      <label htmlFor="bd">Sample data</label>
      <select id="bd" value={form.demo} onChange={set('demo')}>
        <option value="1">Yes, this is a demo brand</option>
        <option value="0">No, real brand</option>
      </select>
      {error && <p className="err" style={{ marginTop: 12 }}>{error}</p>}
      <p><button type="button" className="pri" onClick={save}>Save</button></p>
    </aside>
  );
}

/** The 12 brands in the weekly community vote: add, edit, hide, show. */
export function AdminBrands() {
  const [data, setData] = useState(null);
  const [drawer, setDrawer] = useState(undefined); // undefined = closed, null = new brand, object = edit
  const [error, setError] = useState('');

  const load = useCallback(() => adminGet('/api/admin/brands').then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const brands = data?.brands ?? [];
  const active = brands.filter((b) => b.status === 'active');
  const toggle = async (brand) => {
    try {
      await adminSend('/api/admin/brands', 'POST', { ...brand, status: brand.status === 'active' ? 'hidden' : 'active', is_demo: Boolean(brand.is_demo) });
      load();
    } catch (err) {
      setError(err.message);
    }
  };
  const tiles = [
    ['Active brands', active.length],
    ['Hidden', brands.length - active.length],
    ['Votes this week', brands.reduce((n, b) => n + b.votes, 0)],
    ['Voting week', data?.cycle ?? '-'],
  ];
  let rank = 0;

  return (
    <main>
      <div className="bar" style={{ justifyContent: 'space-between' }}>
        <span className="demo">The weekly community vote. Hidden brands do not appear on the site. Votes shown are for the current voting week.</span>
        <button type="button" className="pri" onClick={() => setDrawer(null)}>Add brand</button>
      </div>
      {error && <p className="err">{error}</p>}
      <div className="tiles">
        {tiles.map(([label, value]) => (
          <div key={label} className="tile" style={{ cursor: 'default' }}>
            <small>{label}</small>
            <strong style={{ fontSize: label === 'Voting week' ? 16 : 26 }}>{value}</strong>
          </div>
        ))}
      </div>
      <table>
        <thead>
          <tr><th>#</th><th>Brand</th><th>Category · City</th><th>Votes</th><th>Status</th><th>Action</th></tr>
        </thead>
        <tbody>
          {brands.map((b) => (
            <tr key={b.id} className="r" onClick={() => setDrawer(b)}>
              <td>{b.status === 'active' ? ++rank : '-'}</td>
              <td><b>{b.name}</b>{b.is_demo ? <span className="demo"> demo</span> : null}<br /><span className="demo">{b.hook}</span></td>
              <td>{[b.category, b.city].filter(Boolean).join(' · ')}</td>
              <td>{b.votes}</td>
              <td><span className={`pill ${b.status === 'active' ? 's-Approved' : 's-Lost'}`}>{b.status === 'active' ? 'Active' : 'Hidden'}</span></td>
              <td><button type="button" onClick={(e) => { e.stopPropagation(); toggle(b); }}>{b.status === 'active' ? 'Hide' : 'Show'}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {data && brands.length === 0 && <div className="empty">No brands yet. Press Add brand, or run <code>cd server &amp;&amp; npm run seed:demo</code> for sample data.</div>}
      {drawer !== undefined && (
        <BrandDrawer key={drawer?.id ?? 'new'} brand={drawer} onClose={() => setDrawer(undefined)} onSaved={() => { setDrawer(undefined); load(); }} />
      )}
    </main>
  );
}
