import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CONSENT_KEY, consentAnswered, consentGiven, trackVisit } from '../../utils/analytics';

/** Loads Google Tag Manager (GA4 and the Meta Pixel are configured inside it) — only after consent, only if VITE_GTM_ID is set. */
function loadTagManager() {
  const id = (import.meta.env.VITE_GTM_ID || '').trim();
  if (!id || window.__sotGtm) return;
  window.__sotGtm = true;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

/**
 * Cookie / consent notice (spec section 3, item 8 and section 12): shown before any analytics cookie is set.
 * "Accept" turns on visit counting, Tag Manager (GA4) and the Meta Pixel; "Essential only" keeps them off.
 * It never blocks the page and opens only once per browser.
 */
export function ConsentNotice() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (consentGiven()) { loadTagManager(); trackVisit(); return; }
    if (!consentAnswered()) setOpen(true);
  }, []);

  const answer = (value) => {
    try { window.localStorage.setItem(CONSENT_KEY, value); } catch { /* storage blocked */ }
    setOpen(false);
    if (value === 'all') { loadTagManager(); trackVisit(); }
  };

  if (!open) return null;
  return (
    <div role="region" aria-label="Cookie notice" className="fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom,0px))] z-[70] mx-auto max-w-xl rounded-lg border border-line bg-ink-850/95 p-4 text-fg shadow-card backdrop-blur md:bottom-4">
      <p className="text-sm leading-relaxed text-fg">
        We use cookies to count visits, banner views and clicks, and to measure our ads (Google Analytics, Meta Pixel).
        Nothing is collected until you agree. See the <Link to="/privacy" className="text-accent underline underline-offset-2">Privacy Policy</Link>.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => answer('all')} className="h-10 rounded-lg bg-brand px-4 text-[11px] font-extrabold uppercase tracking-caps text-on-brand hover:bg-brand-press">Accept</button>
        <button type="button" onClick={() => answer('essential')} className="h-10 rounded-lg border-[1.5px] border-fg px-4 hover:bg-ink-750 text-[11px] font-extrabold uppercase tracking-caps text-fg">Essential only</button>
      </div>
    </div>
  );
}
