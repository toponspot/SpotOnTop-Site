import { Link } from 'react-router-dom';
import { EMPTY_SLOT_HOOKS } from '../../config/emptySlotHooks';
import { cn } from '../../utils/cn';
import '../../styles/empty-slot.css';

/**
 * Bright "this space is free" banner, shown wherever a banner space has no brand yet.
 *
 *   <EmptySlot kind="open" />            → "Place your banner" (links to /banner-submit)
 *   <EmptySlot kind="soon" />            → "Join the waitlist" (booking has not started)
 *   <EmptySlot n={5} portrait />         → pick design 1–15 / the 1080×1350 shape
 *
 * `index` rotates through the designs when several are on screen. It scales to any box.
 * When a brand takes the space, render the brand instead of this.
 */
export function EmptySlot({ kind, n, index = 0, portrait = false, className }) {
  const pool = EMPTY_SLOT_HOOKS.filter((hook) => !kind || hook.kind === kind);
  const hook = n ? EMPTY_SLOT_HOOKS[(n - 1) % EMPTY_SLOT_HOOKS.length] : pool[index % pool.length];
  const open = hook.kind === 'open';
  return (
    <div
      className={cn('sot-empty', portrait && 'portrait', className)}
      style={{ '--bg': hook.bg, '--fg': hook.fg }}
      data-empty-slot={hook.kind}
    >
      <span className="slot" aria-hidden="true" />
      <p className="tag">{open ? 'Ad space · available' : 'Ad space · opening soon'}</p>
      <h3>{hook.hook}</h3>
      <Link className="cta" to={open ? '/banner-submit' : '/join'}>
        {open ? 'Place your banner →' : 'Join the waitlist →'}
      </Link>
      <div className="brand" aria-hidden="true">
        SPOT ON TOP<small>BE SEEN ON TOP</small>
      </div>
    </div>
  );
}
