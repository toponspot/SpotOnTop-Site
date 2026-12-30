import { useEffect } from 'react';
import { cn } from '../../utils/cn';
import { Container } from '../ui/Container';
import { Fill } from '../ui/Fill';
import { fillText } from '../../content/fill';
import { SHOW_EMPTY_SLOTS } from '../../content/pageContent';

/** Sets the browser title ("<Page> | Spot On Top") and the meta description when given, while a page is open. */
export function usePageMeta(title, description) {
  useEffect(() => {
    const before = document.title;
    document.title = title ? `${title} | Spot On Top` : before;
    const meta = document.querySelector('meta[name="description"]');
    const oldDesc = meta?.getAttribute('content');
    if (meta && description) meta.setAttribute('content', description);
    return () => { document.title = before; if (meta && oldDesc) meta.setAttribute('content', oldDesc); };
  }, [title, description]);
}

/** Page hero: kicker, headline (text or a fill ID) and the one-line intro (a fill ID). */
export function PageHero({ kicker, title, titleFill, introFill, intro, introSlot, children }) {
  return (
    <section className="bg-ink-950 pb-12 pt-28 sm:pt-32 lg:pb-16 lg:pt-40">
      <Container>
        <p className="caps text-[11px] font-extrabold text-accent sm:text-xs">{kicker}</p>
        {titleFill ? (
          <Fill id={titleFill} as="h1" className="mt-4 max-w-4xl text-[36px] font-extrabold leading-[1.05] tracking-[-0.04em] text-fg sm:text-[52px] lg:text-[64px]" placeholderClassName="mt-4 max-w-xl" />
        ) : (
          <h1 className="mt-4 max-w-4xl text-[36px] font-extrabold leading-[1.05] tracking-[-0.04em] text-fg sm:text-[52px] lg:text-[64px]">{title}</h1>
        )}
        {intro && <p className="mt-5 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">{intro}</p>}
        {introFill && fillText(introFill) && <Fill id={introFill} className="mt-5 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg" />}
        {/* Empty intro: one muted line "<what> [FILL]", as drawn in the wireframes (not a dashed box). */}
        {introSlot && !(introFill && fillText(introFill)) && SHOW_EMPTY_SLOTS && (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">{introSlot} <span className="text-accent">[FILL]</span></p>
        )}
        {children}
      </Container>
    </section>
  );
}

/** One numbered block of a page (the wireframes' sections). Alternates the two section backgrounds. */
export function Block({ id, kicker, title, tone = 'a', className, children }) {
  return (
    <section id={id} aria-label={title || kicker} className={cn('border-t border-line py-12 lg:py-16', tone === 'a' ? 'bg-section-a' : 'bg-section-b', className)}>
      <Container>
        {kicker && <p className="caps text-[11px] font-extrabold text-accent sm:text-xs">{kicker}</p>}
        {title && <h2 className="mt-3 text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em] text-fg sm:text-[34px]">{title}</h2>}
        <div className={cn(kicker || title ? 'mt-6' : '')}>{children}</div>
      </Container>
    </section>
  );
}

/** A plain card used for benefits, steps and lanes. */
export function Card({ className, children }) {
  return <div className={cn('rounded-lg border border-line bg-ink-800 p-5 sm:p-6', className)}>{children}</div>;
}

/** Numbered steps (Enquiry → Approval → Payment → Go live). Three steps sit in one row of three (About page). */
export function Steps({ steps }) {
  return (
    <ol className={cn('grid gap-3', steps.length === 3 ? 'md:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4')}>
      {steps.map((s, i) => (
        <li key={s.title} className="rounded-lg border border-line bg-ink-800 p-5">
          <p className="text-lg font-extrabold text-accent tabular">{String(i + 1).padStart(2, '0')}</p>
          <p className="mt-1 text-lg font-extrabold text-fg">{s.title}</p>
          {s.text && <p className="mt-2 text-sm leading-relaxed text-fg">{s.text}</p>}
        </li>
      ))}
    </ol>
  );
}

/** Grey text bars (the wireframes' "text goes here" lines), each a little shorter. `label` is read by screen readers. */
export function TextLines({ count = 3, label, className }) {
  if (!SHOW_EMPTY_SLOTS) return null;
  const widths = ['100%', '91%', '82%', '73%', '64%', '56%'];
  return (
    <div className={cn('space-y-2.5', className)} role="img" aria-label={label || 'Text to be supplied'}>
      {Array.from({ length: count }, (_, i) => <div key={i} className="h-2 rounded-full bg-fg/15" style={{ width: widths[i % widths.length] }} />)}
    </div>
  );
}

/** Question rows still to be written (wireframe "Question [FILL]"): same look as FaqList, nothing to open yet. */
export function PendingFaq({ count = 3, note }) {
  if (!SHOW_EMPTY_SLOTS) return null;
  return (
    <div className="border-t border-line">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center justify-between gap-3 border-b border-line py-4 font-bold text-fg">
          <span>Question <span className="text-accent">[FILL]</span></span>
          <span aria-hidden="true" className="text-fg">+</span>
        </div>
      ))}
      {note && <p className="mt-3 text-xs text-fg-subtle">{note}</p>}
    </div>
  );
}

/** Accordion list of questions. */
export function FaqList({ items, idPrefix }) {
  return (
    <div className="border-t border-line">
      {items.map((item, i) => (
        <details key={item.q} className="group border-b border-line" id={`${idPrefix}-${i}`}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 font-bold text-fg">
            {item.q}
            <span aria-hidden="true" className="text-fg transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="pb-4 text-[15px] leading-relaxed text-fg">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
