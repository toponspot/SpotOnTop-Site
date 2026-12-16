import { Link } from 'react-router-dom';
import { useUI } from '../../context/UIContext';

/**
 * Fixed bottom bar on every page on mobile (spec section 6, "Mobile behaviour"): Book a spot · Join community · Get quote.
 * Join community goes to Connect; Get quote opens the same Book popup. Nothing opens on page load.
 */
export function MobileBar() {
  const { openBooking } = useUI();
  const item = 'flex h-12 flex-1 items-center justify-center rounded-lg text-[12px] font-extrabold';
  return (
    <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 z-[60] border-t border-line bg-ink-950/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden">
      <div className="flex gap-2">
        <button type="button" onClick={() => openBooking()} className={`${item} bg-gold-gradient text-navy`}>Book a spot</button>
        <Link to="/connect" className={`${item} border border-line-strong text-fg`}>Join community</Link>
        <button type="button" onClick={() => openBooking()} className={`${item} border border-line-strong text-fg`}>Get quote</button>
      </div>
    </nav>
  );
}
