import { useState } from 'react';
import { ArrowRight, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FAQ_HOME } from '../../../content/pageContent';
import { useApiQuery } from '../../../hooks/useApiQuery';
import { useRelativeNow } from '../../../hooks/useRelativeNow';
import { cn } from '../../../utils/cn';
import { formatNumber } from '../../../utils/currency';
import { Skeleton } from '../../ui/AsyncState';
import { Container } from '../../ui/Container';
import { DemoBadge, DemoTag } from '../../ui/DemoBadge';

function timeLeft(closesAt, now) {
  const ms = Math.max(0, Date.parse(closesAt) - now);
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
  return `${d}d ${h}h ${m}m`;
}

/** Block 6: weekly vote report, top 3 only, read-only (spec page 12). Voting itself is on Connect. */
function VoteReport() {
  const query = useApiQuery('votesWeekly', {}, { pollInterval: 60000 });
  const now = useRelativeNow(30000);
  const data = query.data;
  return (
    <div id="community-pick" aria-labelledby="vote-report-title">
      <DemoTag data={data} large className="mb-4" />
      <p className="caps text-[11px] font-extrabold text-accent sm:text-xs">Community · this week</p>
      <h2 id="vote-report-title" className="mt-3 text-[28px] font-extrabold leading-[1.08] tracking-[-0.035em] text-fg sm:text-[36px] lg:text-[40px]">Top 3 brands by vote</h2>
      <ol className="mt-4 space-y-2 sm:mt-6 sm:space-y-2.5">
        {(data?.top ?? [null, null, null]).map((b, i) => (
          <li key={b?.id ?? i} className="flex items-center gap-3 rounded-lg border border-line bg-ink-800 px-4 py-2.5 sm:py-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-extrabold text-navy">{i + 1}</span>
            {b ? <span className="flex-1 truncate font-bold text-fg">{b.name}</span> : <Skeleton className="h-5 flex-1" />}
            {b && <span className="text-sm font-bold text-fg tabular">{formatNumber(b.votes)} votes</span>}
          </li>
        ))}
      </ol>
      <Link to="/connect#community-pick" className="mt-5 inline-flex h-12 items-center gap-2 rounded-lg border-2 border-gold px-5 font-extrabold text-accent hover:bg-gold hover:text-navy">
        Vote on Connect <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-fg-subtle">
        <span>Weekly vote report · read-only on Home{data?.closesAt ? ` · closes in ${timeLeft(data.closesAt, now)}` : ''}</span>
        <DemoBadge data={data} large />
      </p>
    </div>
  );
}

/** Block 7: three questions, tap to open, link to all FAQs (spec page 13). No price or payment answer on Home. */
function HomeFaq() {
  const [open, setOpen] = useState(-1);
  return (
    <div id="faq" aria-labelledby="home-faq-title">
      <p className="caps text-[11px] font-extrabold text-accent sm:text-xs">FAQ</p>
      <h2 id="home-faq-title" className="mt-3 text-[28px] font-extrabold leading-[1.08] tracking-[-0.035em] text-fg sm:text-[36px] lg:text-[40px]">Clear answers.</h2>
      <div className="mt-4">
        {FAQ_HOME.map((item, index) => {
          const isOpen = open === index;
          return (
            <div key={item.q} className="border-b border-line">
              <h3>
                <button type="button" id={`hfaq-b-${index}`} aria-expanded={isOpen} aria-controls={`hfaq-p-${index}`} onClick={() => setOpen(isOpen ? -1 : index)}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left font-bold text-fg sm:py-4">
                  {item.q}
                  {isOpen ? <X className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> : <Plus className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />}
                </button>
              </h3>
              <div id={`hfaq-p-${index}`} role="region" aria-labelledby={`hfaq-b-${index}`} className={cn('grid transition-[grid-template-rows] duration-200', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                <div className={cn('overflow-hidden', isOpen ? 'visible' : 'invisible')}><p className="pb-4 text-[15px] leading-relaxed text-fg-muted">{item.a}</p></div>
              </div>
            </div>
          );
        })}
      </div>
      <Link to="/contact#faq" className="mt-5 inline-flex items-center gap-1 font-extrabold text-accent hover:underline">All FAQs (Contact Us) <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
    </div>
  );
}

/** Blocks 6 and 7 side by side on desktop, stacked on mobile. */
export function VoteAndFaq() {
  return (
    <section className="bg-section-a py-10 sm:py-14 lg:py-20">
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0">
          <VoteReport />
          <HomeFaq />
        </div>
      </Container>
    </section>
  );
}
