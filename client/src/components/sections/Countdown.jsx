import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { cn } from '../../utils/cn';
import '../../styles/countdown.css';

/** Launch moment: 1 Jan 2027, midnight India time. Keep the +05:30. */
const TARGET = Date.parse('2027-01-01T00:00:00+05:30');
/** Home only: the compact block hides itself a month after launch. */
const HIDE_AFTER = Date.parse('2027-02-01T00:00:00+05:30');
/** Shown by ?cd=count once the target has passed (testing only). */
const SAMPLE_DIFF = 9 * 864e5 + 5 * 36e5 + 27 * 6e4 + 41e3;

const pad = (n) => String(Math.floor(n)).padStart(2, '0');

/** The 7 facilities, each with its sketch icon. All say "Coming soon": no dates and no "Live" until the owner decides. */
const ITEMS = [
  ['Coupons from brands', <><path pathLength="1" d="M8 22h48v8a4 4 0 0 0 0 8v8H8v-8a4 4 0 0 0 0-8z" /><path pathLength="1" d="M26 22v24" strokeDasharray="2 3" /><path pathLength="1" d="M38 31l6 6M44 31l-6 6" /></>],
  ['Local shops, India and USA', <><path pathLength="1" d="M8 26l4-14h40l4 14z" /><path pathLength="1" d="M10 26v26h44V26" /><path pathLength="1" d="M26 52V38h12v14" /></>],
  ['Business and price news', <><path pathLength="1" d="M10 14h36v36H14a4 4 0 0 1-4-4z" /><path pathLength="1" d="M46 24h8v22a4 4 0 0 1-8 4" /><path pathLength="1" d="M17 23h22M17 31h22M17 39h14" /></>],
  ['Influencer section', <><circle pathLength="1" cx="32" cy="22" r="9" /><path pathLength="1" d="M14 54c2-12 10-18 18-18s16 6 18 18" /><path pathLength="1" d="M48 10l2 4 4 .6-3 3 .8 4.2-3.8-2-3.8 2 .8-4.2-3-3 4-.6z" /></>],
  ['Creator videos and contests', <><rect pathLength="1" x="8" y="14" width="48" height="36" rx="6" /><path pathLength="1" d="M27 24l14 8-14 8z" /><path pathLength="1" d="M20 56h24" /></>],
  ['Founder chat rooms', <><path pathLength="1" d="M8 12h32a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H22l-10 8v-8H8z" /><path pathLength="1" d="M48 26h6a2 2 0 0 1 2 2v16h-4v6l-8-6H28" /></>],
  ['The Spot On Top app', <><rect pathLength="1" x="18" y="6" width="28" height="52" rx="6" /><path pathLength="1" d="M28 12h8" /><circle pathLength="1" cx="32" cy="50" r="2.5" /><path pathLength="1" d="M25 24h14M25 32h14M25 40h9" /></>],
];

/** Each card is sketched in as it rises up the screen (progress 0 → 1); with reduced motion all are complete at once. */
function SketchList() {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const cards = [...ref.current.children].map((card) => ({ card, strokes: [...card.querySelectorAll('svg [pathLength]')] }));
    const scrub = () => {
      const vh = window.innerHeight;
      cards.forEach(({ card, strokes }) => {
        const p = reduced ? 1 : Math.max(0, Math.min(1, (vh * 0.92 - card.getBoundingClientRect().top) / (vh * 0.45)));
        card.style.setProperty('--p', p.toFixed(3));
        strokes.forEach((el) => {
          // The dashed line of the coupon keeps its own dash pattern, so it fades in instead.
          if (el.hasAttribute('stroke-dasharray')) { el.style.opacity = p; return; }
          el.style.strokeDasharray = '1';
          el.style.strokeDashoffset = (1 - p).toFixed(3);
        });
        card.classList.toggle('is-done', p >= 0.98);
      });
    };
    scrub();
    window.addEventListener('scroll', scrub, { passive: true });
    window.addEventListener('resize', scrub);
    return () => {
      window.removeEventListener('scroll', scrub);
      window.removeEventListener('resize', scrub);
    };
  }, [reduced]);

  return (
    <div className="sot-cd__list" ref={ref}>
      {ITEMS.map(([title, icon]) => (
        <div key={title} className="sot-it">
          <svg viewBox="0 0 64 64" aria-hidden="true">{icon}</svg>
          <div>
            <div className="sot-it__t">{title}</div>
            <span className="sot-it__tag">Coming soon</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Countdown to 1 January 2027. `full` (About Us) adds the 7 sketch cards and stays after launch;
 * the compact one (Home) links to it and hides itself on 1 February 2027.
 * At the target moment the timer is replaced by the announcement by itself.
 * Test without waiting: ?cd=live (announcement) or ?cd=count (counting) in the page URL.
 */
export function Countdown({ full = false, className }) {
  const test = new URLSearchParams(useLocation().search).get('cd');
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const testing = test === 'live' || test === 'count';
  if (!full && !testing && now >= HIDE_AFTER) return null;

  const live = test === 'live' || (!testing && now >= TARGET);
  const diff = test === 'count' && now >= TARGET ? SAMPLE_DIFF : Math.max(0, TARGET - now);
  const boxes = [
    [pad(diff / 864e5), 'Days'],
    [pad((diff % 864e5) / 36e5), 'Hours'],
    [pad((diff % 36e5) / 6e4), 'Minutes'],
    [pad((diff % 6e4) / 1e3), 'Seconds'],
  ];
  const id = full ? 'coming-soon' : 'countdown';

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('border-t border-line', className)}>
      <div className={cn('sot-cd', live && 'is-live')}>
        <div className="sot-cd__kick">Coming soon</div>
        <h2 id={`${id}-title`} className="sot-cd__title">Big things are coming to <em>Spot On Top.</em></h2>
        <p className="sot-cd__sub">New facilities for shopkeepers and brands, in the India and USA zone.</p>
        <div className="sot-cd__timer" role="timer" aria-label="Countdown to 1 January 2027">
          {boxes.map(([value, label]) => (
            <div key={label} className="sot-cd__box"><div className="sot-cd__num">{value}</div><div className="sot-cd__lbl">{label}</div></div>
          ))}
        </div>
        <p className="sot-cd__note">We announce on 1 January 2027, 12:00 am IST.</p>
        <div className="sot-cd__ann">
          <strong>Your countdown has started. <em>Coming soon.</em></strong>
          <p>New facilities for shopkeepers and brands, in India and the USA.{full && ' Here is what is coming.'}</p>
        </div>
        {full ? (
          <>
            <div className="sot-cd__hint"><i /> Scroll slowly. Each facility is sketched in, then revealed.</div>
            <SketchList />
            <div className="sot-cd__why"><b>Why we are building this:</b> to help shopkeepers and brands be seen and find customers across India and the USA, all in one place.</div>
          </>
        ) : (
          <Link className="sot-cd__btn" to="/about#coming-soon">See what is coming</Link>
        )}
      </div>
    </section>
  );
}
