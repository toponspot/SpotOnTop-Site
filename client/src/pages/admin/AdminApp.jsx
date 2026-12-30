import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { API_CONFIG } from '../../config/api.config';
import { adminDownloadCsv, adminLogin, adminSession } from '../../services/adminApi';
import { AdminBrandIds } from './AdminBrandIds';
import { AdminAudit, AdminNumbers } from './AdminNumbers';
import { AdminPayments } from './AdminPayments';
import '../../styles/admin.css';
import { AdminBanners } from './AdminBanners';
import { AdminBrands } from './AdminBrands';
import { AdminLeads } from './AdminLeads';

const TITLES = {
  '/admin': 'admin', '/admin/banners': 'banners', '/admin/brands': 'vote brands', '/admin/brand-ids': 'brand IDs',
  '/admin/payments': 'payments', '/admin/numbers': 'numbers', '/admin/audit': 'audit log',
};

function Login({ onDone }) {
  const [user, setUser] = useState('admin');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await adminLogin(user.trim(), pass);
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="login" onSubmit={submit}>
      <img src="/brand/logo-dark.svg" alt="Spot On Top" width="440" height="100" style={{ width: 'auto', height: 34 }} />
      <p style={{ color: 'var(--mu)', margin: '8px 0 0' }}>Admin</p>
      <label htmlFor="adm-user">Username</label>
      <input id="adm-user" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" />
      <label htmlFor="adm-pass">Password</label>
      <input id="adm-pass" type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" autoFocus />
      {error && <p className="err" role="alert" style={{ marginTop: 14 }}>{error}</p>}
      {!API_CONFIG.baseUrl && import.meta.env.PROD && (
        <p className="demo" style={{ marginTop: 14 }}>VITE_API_BASE_URL is not set, so the website does not know where the server is.</p>
      )}
      <p style={{ marginTop: 18 }}>
        <button className="pri" type="submit" disabled={busy || !pass}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </p>
    </form>
  );
}

/** /admin, /admin/banners, /admin/brands: the team's view of leads, banners and the weekly vote. */
export default function AdminApp() {
  const [signedIn, setSignedIn] = useState(Boolean(adminSession.get()));

  // Admin pages are not scaled down like the public site, and are kept out of search engines.
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.zoom;
    html.style.zoom = '1';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex,nofollow';
    document.head.appendChild(meta);
    const title = document.title;
    document.title = 'Admin | Spot On Top';
    window.scrollTo(0, 0);
    return () => {
      html.style.zoom = previous;
      meta.remove();
      document.title = title;
    };
  }, []);

  useEffect(() => adminSession.onLogout(() => setSignedIn(false)), []);

  const path = useLocation().pathname.replace(/\/$/, '') || '/admin';
  const section = TITLES[path] ?? 'admin';

  if (!signedIn) {
    return (
      <div className="sot-admin">
        <main><Login onDone={() => setSignedIn(true)} /></main>
      </div>
    );
  }

  const logout = () => {
    adminSession.clear();
    setSignedIn(false);
  };
  const tab = ({ isActive }) => `btn${isActive ? ' on' : ''}`;
  return (
    <div className="sot-admin">
      <header>
        <img src="/brand/logo-dark.svg" alt="Spot On Top" width="440" height="100" style={{ width: 'auto', height: 32 }} />
        <span style={{ color: 'var(--mu)', fontSize: 16 }}>{section}</span>
        <span className="sp" />
        <NavLink to="/admin" end className={tab}>Leads</NavLink>
        <NavLink to="/admin/banners" className={tab}>Banners</NavLink>
        <NavLink to="/admin/brand-ids" className={tab}>Brand IDs</NavLink>
        <NavLink to="/admin/payments" className={tab}>Payments</NavLink>
        <NavLink to="/admin/numbers" className={tab}>Numbers</NavLink>
        <NavLink to="/admin/brands" className={tab}>Vote brands</NavLink>
        <NavLink to="/admin/audit" className={tab}>Audit log</NavLink>
        {section === 'admin' && <button type="button" onClick={() => adminDownloadCsv().catch(() => {})}>Export CSV</button>}
        <button type="button" onClick={logout}>Log out</button>
      </header>
      <Routes>
        <Route index element={<AdminLeads />} />
        <Route path="banners" element={<AdminBanners />} />
        <Route path="brands" element={<AdminBrands />} />
        <Route path="brand-ids" element={<AdminBrandIds />} />
        <Route path="payments" element={<AdminPayments onCsv={() => adminDownloadCsv('/api/admin/payments.csv', 'spotontop-payments.csv').catch(() => {})} />} />
        <Route path="numbers" element={<AdminNumbers />} />
        <Route path="audit" element={<AdminAudit />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  );
}
