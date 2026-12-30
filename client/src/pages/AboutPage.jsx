import { ArrowRight } from 'lucide-react';
import { Countdown } from '../components/sections/Countdown';
import { FinalCta } from '../components/sections/home/FinalCta';
import { Block, Card, PageHero, TextLines, usePageMeta } from '../components/page/PageParts';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Placeholder } from '../components/ui/Fill';
import { useUI } from '../context/UIContext';
import { useApiQuery } from '../hooks/useApiQuery';
import { fillText } from '../content/fill';
import { formatNumber } from '../utils/currency';
import businessImg from '../assets/images/about-business.png';
import customerImg from '../assets/images/about-customer.png';

/**
 * /about: spec wireframe (page 21) plus the Dec 2026 update: Founder's journey, address and office photo removed;
 * "Problems we are solving", "For Customers / For Businesses" and the full countdown added.
 * A slot with text shows the text; an empty slot shows the wireframe's dashed box with the wireframe's own wording.
 */

/** Text card once written; until then the dashed box "<label> / <note>". */
function Slot({ id, label, note, className, children }) {
  const value = fillText(id);
  if (!value) return <Placeholder id={id} label={label} note={note} className={className} />;
  return children ? children(value) : <Card className={className}><p className="font-extrabold text-fg">{label}</p><p className="mt-2 text-sm leading-relaxed text-fg">{value}</p></Card>;
}

const daysSince = (iso) => {
  const start = Date.parse(`${iso}T00:00:00`);
  return Number.isFinite(start) ? Math.max(1, Math.floor((Date.now() - start) / 86400000) + 1) : null;
};

const SOON = <Badge tone="soon" size="sm">Coming soon</Badge>;

/** Final copy from the update pack: do not reword. The third value marks what is not built yet. */
const PROBLEMS = [
  ['Good brands stay invisible', 'Even very good brands get lost in the noise. We give them a visible spot in front of real visitors.'],
  ['Ad money comes back with no proof', 'Every banner has its own live views and clicks, counted openly.'],
  ['India and the USA rarely meet', 'One site, with visitors from India and the USA. A US brand entering India, or an Indian brand entering the USA, can place a banner.'],
  ['Shoppers should not pay to find a discount', 'Coupons on Spot On Top will be free for shoppers.', true],
  ['Businesses get only a plain listing', 'We are building catalog-wise sections, deals and creators, so businesses are seen and connected, not just listed.', true],
];

function Audience({ img, title, tag, points, children }) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-center gap-3 sm:gap-4">
        {/* The character has a see-through background and sits on a light red circle. */}
        <span className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-brand/10 sm:h-20 sm:w-20"><img src={img} alt="" width={600} height={600} className="h-full w-full scale-[1.31]" /></span>
        <h3 className="text-xl font-extrabold text-fg">{title}</h3>
        <Badge tone="neutral" size="sm">{tag}</Badge>
      </div>
      <ul className="mb-6 mt-5 space-y-2 text-fg">
        {points.map((p) => <li key={p} className="flex items-center gap-3"><span className="h-2 w-2 shrink-0 rounded-full bg-brand" aria-hidden="true" />{p}</li>)}
      </ul>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 font-extrabold">{children}</div>
    </Card>
  );
}

export function AboutPage() {
  const { openBooking } = useUI();
  usePageMeta('About Us', 'Why Spot On Top exists, the problems we are solving and what is coming next.');
  const home = useApiQuery('homeStats', { range: 90 }).data;
  const board = useApiQuery('bannerBoard').data;
  // Block 7: real numbers only after go-live; "—" until then.
  const live = home?.mode === 'live' && home.live_since;
  const sum = (key) => home?.series?.reduce((n, d) => n + (d[key] || 0), 0) ?? 0;
  const counters = [
    ['brands', live ? board?.banners?.length ?? null : null],
    ['banner views', live ? sum('banner_views') : null],
    ['clicks', live ? sum('clicks') : null],
    ['days live', live ? daysSince(home.live_since) : null],
  ];
  const steps = fillText('F023') || [];

  return (
    <>
      {/* 1 · Hero */}
      <PageHero kicker="About Us" titleFill="F001" introFill="F002" introSlot="One-line promise" />

      {/* 2 · Why Spot On Top exists */}
      <Block kicker="Why Spot On Top exists" tone="a">
        <div className="grid gap-4 md:grid-cols-3">
          <Slot id="F003" label="The problem" note="2–3 short lines [FILL]" className="min-h-[112px]" />
          <Slot id="F004" label="The idea" note="2–3 short lines [FILL]" className="min-h-[112px]" />
          <Slot id="F005" label="What we built" note="2–3 short lines [FILL]" className="min-h-[112px]" />
        </div>
      </Block>

      {/* 3 · Problems we are solving */}
      <Block kicker="Problems we are solving" tone="b">
        <div className="grid gap-4 md:grid-cols-6">
          {PROBLEMS.map(([title, text, soon], i) => (
            <Card key={title} className={i < 3 ? 'md:col-span-2' : 'md:col-span-3'}>
              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                <h3 className="text-lg font-extrabold text-fg">{title}</h3>
                {soon && SOON}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-fg">{text}</p>
            </Card>
          ))}
        </div>
      </Block>

      {/* For Customers / For Businesses. Pictures and B2C / B2B tags will be revised later. */}
      <Block tone="a">
        <div className="text-center">
          <h2 className="text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em] text-fg sm:text-[34px]">SPOT ON TOP</h2>
          <p className="mt-2 text-xl font-extrabold text-accent">Discover • Save • Grow</p>
          <p className="mt-2 text-fg-muted">One platform. Two different experiences.</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Audience img={customerImg} title="For Customers" tag="B2C" points={['Discover offers', 'Find brands', 'Use coupons', 'Save money']}>
            {/* Offers are not live yet: shown, but not a link. */}
            <span className="caps inline-flex h-11 items-center gap-2 rounded-lg bg-brand px-5 text-xs text-on-brand">Explore Offers <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
            {SOON}
          </Audience>
          <Audience img={businessImg} title="For Businesses" tag="B2B" points={['List your brand', 'Promote products', 'Get visibility', 'Reach more customers']}>
            <Button variant="outline" size="sm" className="!h-11" onClick={() => openBooking()}>Register Your Brand <ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
          </Audience>
        </div>
      </Block>

      {/* Countdown, full version (id="coming-soon": the Home button links here) */}
      <Countdown full className="bg-section-b" />

      {/* 4 · The company behind it */}
      {/* <Block kicker="The company behind it" title="Orator Hype Private Limited" tone="a">
        <div className="grid gap-4 md:grid-cols-3">
          <Slot id="F016" label="When it started" note="[FILL]" className="min-h-[104px]" />
          <Slot id="F017" label="How it is going" note="[FILL]" className="min-h-[104px]" />
          <Slot id="F018" label="How the plan came about" note="[FILL]" className="min-h-[104px]" />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {['F019', 'F020', 'F021'].map((id, i) => (
            <Slot key={id} id={id} label={`Stand-by point ${i + 1}`} note="real facts only [FILL]" className="!py-4" />
          ))}
        </div>
      </Block> */}

      {/* 5 · How Spot On Top works: Step 1, Step 2, Step 3 */}
      <Block kicker="How Spot On Top works" tone="a">
        <ol className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <li key={i} className="rounded-lg border border-line bg-ink-800 p-5 sm:p-6">
              <p className="text-xl font-extrabold text-fg">{steps[i]?.title || `Step ${i + 1}`}</p>
              {steps[i]?.text && <p className="mt-3 text-sm leading-relaxed text-fg">{steps[i].text}</p>}
            </li>
          ))}
        </ol>
      </Block>

      {/* 6 · What we believe */}
      <Block kicker="What we believe" tone="b">
        <div className="grid gap-4 md:grid-cols-3">
          {['F024', 'F025', 'F026'].map((id, i) => (
            <Slot key={id} id={id} label={`Belief ${i + 1}`} note="1 line [FILL]">
              {(t) => <Card><p className="font-bold text-fg">{t}</p></Card>}
            </Slot>
          ))}
        </div>
      </Block>

      {/* 7 · Since launch (real numbers after go-live) */}
      <Block kicker="Since launch (real numbers after go-live)" tone="a">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {counters.map(([label, v]) => (
            <Card key={label} className="!py-5 text-center">
              <p className="text-3xl font-extrabold text-fg tabular">{v == null ? '—' : formatNumber(v)}</p>
              <p className="mt-1 text-xs text-fg-subtle">{label}</p>
            </Card>
          ))}
        </div>
      </Block>

      {/* 8 · Team (optional): 4 people */}
      {/* <Block kicker="Team (optional)" tone="a">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => {
            const person = Array.isArray(fillText('F028')) ? fillText('F028')[i] : null;
            return person
              ? <Card key={i} className="min-h-[112px] text-center"><p className="font-bold text-fg">{person.name || person}</p>{person.role && <p className="text-sm text-fg-muted">{person.role}</p>}</Card>
              : <Placeholder key={i} id="F028" label="Person" note="photo · name · role" className="min-h-[112px]" />;
          })}
        </div>
      </Block> */}

      {/* 9 · Where we are: no address and no office photo (Dec 2026 update) */}
      <Block kicker="Where we are" tone="b">
        {fillText('NEW_ABOUT_WHERE')
          ? <p className="max-w-3xl text-lg font-bold leading-relaxed text-fg">{fillText('NEW_ABOUT_WHERE')}</p>
          : <TextLines count={3} label="Text to be supplied" />}
        <p className="mt-4"><a href={`mailto:${fillText('F029')}`} className="font-extrabold text-accent hover:underline">{fillText('F029')}</a></p>
      </Block>

      {/* 10 · Closing */}
      <FinalCta id="about-cta" title={fillText('F031') || 'Ready to be seen on top?'} secondary={null} />
    </>
  );
}
