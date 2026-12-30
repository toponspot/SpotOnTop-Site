import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ConsentNotice } from './components/layout/ConsentNotice';
import { Footer } from './components/layout/Footer';
import { MobileBar } from './components/layout/MobileBar';
import { RouteTracker } from './components/layout/RouteTracker';
import { Navbar } from './components/layout/Navbar';
import { ScrollManager } from './components/layout/ScrollManager';
import { AppProviders } from './context/AppProviders';
import { BannerSubmitPage } from './pages/BannerSubmitPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { MOVED_SECTIONS, SECTION_IDS } from './utils/scroll';

// The team's admin screens (/admin) load only when opened, so they never slow the public site.
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

// The other main-menu pages (final build spec v2, section 4) load when opened.
const page = (load, name) => lazy(() => load().then((m) => ({ default: m[name] })));
const ConnectPage = page(() => import('./pages/ConnectPage'), 'ConnectPage');
const CommercialTermsPage = page(() => import('./pages/CommercialTermsPage'), 'CommercialTermsPage');
const AboutPage = page(() => import('./pages/AboutPage'), 'AboutPage');
const BlogPage = page(() => import('./pages/BlogPage'), 'BlogPage');
const BlogPostPage = page(() => import('./pages/BlogPage'), 'BlogPostPage');
const ContactPage = page(() => import('./pages/ContactPage'), 'ContactPage');
const BrandsPage = page(() => import('./pages/BrandsPage'), 'BrandsPage');
const ComingSoonPage = page(() => import('./pages/ComingSoonPage'), 'ComingSoonPage');
const InternalTrafficPage = page(() => import('./pages/InternalTrafficPage'), 'InternalTrafficPage');

/**
 * "/" and "/:section" both render the same landing page. Because they are one route,
 * moving between /pricing and /faq does not remount the page: only the scroll changes.
 */
function LandingRoute() {
  const { section } = useParams();
  // Sections that left Home (e.g. /pricing, /quote-builder) open on their new page.
  if (section && MOVED_SECTIONS[section]) return <Navigate to={MOVED_SECTIONS[section]} replace />;
  if (section && !SECTION_IDS.includes(section)) return <Navigate to="/" replace />;
  return <HomePage />;
}

export default function App() {
  const { pathname } = useLocation();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <AppProviders>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/admin/*" element={<AdminApp />} />
          </Routes>
        </Suspense>
      </AppProviders>
    );
  }
  return (
    <AppProviders>
      <ScrollManager />
      <RouteTracker />
      <a
        href="#main"
        className="sr-only z-[100] rounded-lg bg-brand px-4 py-2 font-bold text-on-brand focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Suspense fallback={<div className="min-h-screen" />}>
        <Routes>
          <Route path="/connect" element={<ConnectPage />} />
          <Route path="/commercial-terms" element={<CommercialTermsPage />} />
          <Route path="/payment-terms" element={<Navigate to="/commercial-terms" replace />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/brands" element={<BrandsPage />} />
          {/* Placeholder pages for new facilities: reachable by address only, not in the menu. */}
          {['coupons', 'creators', 'community', 'news', 'app'].map((id) => <Route key={id} path={`/${id}`} element={<ComingSoonPage key={id} id={id} />} />)}
          <Route path="/internal-on" element={<InternalTrafficPage on />} />
          <Route path="/internal-off" element={<InternalTrafficPage on={false} />} />
          <Route path="/terms" element={<LegalPage doc="terms" />} />
          <Route path="/privacy" element={<LegalPage doc="privacy" />} />
          <Route path="/disclaimer" element={<LegalPage doc="disclaimer" />} />
          <Route path="/banner-submit" element={<BannerSubmitPage />} />
          <Route path="/:section?" element={<LandingRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </main>
      <Footer />
      {/* Room for the fixed mobile bar, so it never covers the footer. */}
      <div aria-hidden="true" className="h-[72px] md:hidden" />
      <MobileBar />
      <ConsentNotice />
    </AppProviders>
  );
}