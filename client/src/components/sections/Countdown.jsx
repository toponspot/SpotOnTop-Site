import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { trackFeature } from '../../utils/analytics';
import { cn } from '../../utils/cn';
import { FacilityIcon } from '../ui/FacilityIcons';
import '../../styles/countdown.css';

/** Launch moment: 1 Jan 2027, midnight India time. Keep the +05:30. */
const TARGET = Date.parse('2027-01-01T00:00:00+05:30');
/** Home only: the compact block hides itself a month after launch. */
const HIDE_AFTER = Date.parse('2027-02-01T00:00:00+05:30');
/** Shown by ?cd=count once the target has passed (testing only). */
const SAMPLE_DIFF = 9 * 864e5 + 5 * 36e5 + 27 * 6e4 + 41e3;

const pad = (n) => String(Math.floor(n)).padStart(2, '0');

/** The six facilities (rebrand list, Dec 2026). All say "Coming soon": no dates, prices or links until the owner decides. */
const ITEMS = [
  ['coupons', 'Coupons from brands'],
  ['shops', 'Local shops, India and USA'],
  ['news', 'Business and price news'],
  ['creators', 'Influencer section'],
  ['community', 'Founder chat rooms'],
  ['app', 'The Spot On Top app'],
];

/** Each card is sketched in as it rises up the screen (progress 0 → 1); with reduced motion all are complete at once. */
function SketchList() {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const cards = [...ref.current.children].map((card) => ({ card, strokes: [...card.querySelectorAll('svg [pathLength]')], fills: [...card.querySelectorAll('svg [data-fade]')] }));
    const scrub = () => {
      const vh = window.innerHeight;
      cards.forEach(({ card, strokes, fills }) => {
        const p = reduced ? 1 : Math.max(0, Math.min(1, (vh * 0.92 - card.getBoundingClientRect().top) / (vh * 0.45)));
        card.style.setProperty('--p', p.toFixed(3));
        strokes.forEach((el) => {
          el.style.strokeDasharray = '1';
          el.style.strokeDashoffset = (1 - p).toFixed(3);
        });
        fills.forEach((el) => { el.style.opacity = p; });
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
      {ITEMS.map(([id, title]) => (
        // Not a link (nothing is live yet). The click is only counted, to see which facility people want most.
        <div key={id} className="sot-it" onClick={() => trackFeature(`coming_soon_${id}`)}>
          <FacilityIcon name={id} />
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
 * Countdown to 1 January 2027. `full` (About Us) adds the six sketch cards and stays after launch;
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
        <h2 id={`${id}-title`} className="sot-cd__title">Big things are coming to <em>Spot On Top</em></h2>
        <p className="sot-cd__sub">New facilities for shopkeepers and brands, in the India and USA zone.</p>
        <div className="sot-cd__timer" role="timer" aria-label="Countdown to 1 January 2027">
          {boxes.map(([value, label]) => (
            <div key={label} className="sot-cd__box"><div className="sot-cd__num">{value}</div><div className="sot-cd__lbl">{label}</div></div>
          ))}
        </div>
        <p className="sot-cd__note">We announce on 1 January 2027, 12:00 am IST.</p>
        <div className="sot-cd__ann">
          <strong>We are live. <em>New facilities are coming soon.</em></strong>
        </div>
        {full ? (
          <>
            <SketchList />
            <div className="sot-cd__why"><b>Why we are building this:</b> to help shopkeepers and brands be seen and find customers across India and the USA, all in one place.</div>
          </>
        ) : (
          <Link className="sot-cd__btn" to="/about#coming-soon" onClick={() => trackFeature('see_what_is_coming')}>See what is coming</Link>
        )}
      </div>
    </section>
  );
}
