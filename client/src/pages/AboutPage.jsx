import { FinalCta } from '../components/sections/home/FinalCta';
import { Block, Card, PageHero, TextLines, usePageMeta } from '../components/page/PageParts';
import { Placeholder } from '../components/ui/Fill';
import { useApiQuery } from '../hooks/useApiQuery';
import { fillText } from '../content/fill';
import { formatNumber } from '../utils/currency';
import officePhoto from '../assets/images/office.png';
import founderPhoto from '../assets/images/founder-avatar.svg';

/**
 * /about: built exactly from the spec wireframe (page 21, blocks 1–10).
 * A slot with text shows the text; an empty slot shows the wireframe's dashed box with the wireframe's own wording.
 */

/** Text card once written; until then the dashed box "<label> / <note>". */
function Slot({ id, label, note, className, children }) {
  const value = fillText(id);
  if (!value) return <Placeholder id={id} label={label} note={note} className={className} />;
  return children ? children(value) : <Card className={className}><p className="font-extrabold text-fg">{label}</p><p className="mt-2 text-sm leading-relaxed text-fg-muted">{value}</p></Card>;
}

const daysSince = (iso) => {
  const start = Date.parse(`${iso}T00:00:00`);
  return Number.isFinite(start) ? Math.max(1, Math.floor((Date.now() - start) / 86400000) + 1) : null;
};

export function AboutPage() {
  usePageMeta('About Us', 'Why Spot On Top exists, the founder journey and the company behind it.');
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

      {/* 3 · Founder's journey: photo left, quote + 5 milestones right */}
      <Block kicker="Founder’s journey" tone="b">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.55fr)_minmax(0,1fr)] lg:gap-8">
          {/* F006: placeholder avatar until the owner sends a new founder photo (23 Dec 2026). On desktop it stretches to the milestones' height so
              top and bottom edges line up; the name sits on the photo so it does not add height below it. */}
          <figure className="relative m-0 aspect-square overflow-hidden rounded-lg border border-line lg:aspect-auto lg:h-full">
            <img src={founderPhoto} alt="Hemant Mehta, Founder" width={800} height={800} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top" />
            {fillText('F007') && (
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-5 pb-4 pt-10 font-extrabold text-[#F5F4EE]">{fillText('F007')}</figcaption>
            )}
          </figure>
          <div className="flex flex-col gap-3">
            <Slot id="F008" label="Quote" note="1–2 lines in his own words [FILL]" className="!py-4">
              {(t) => <blockquote className="rounded-lg border border-line bg-ink-800 px-5 py-4 text-center text-lg font-bold text-fg">“{t}”</blockquote>}
            </Slot>
            {['F009', 'F010', 'F011', 'F012', 'F013'].map((id, i) => (
              <Slot key={id} id={id} label={`Milestone ${i + 1}`} note="Year + 1 line [FILL]" className="!py-4">
                {(t) => <div className="rounded-lg border border-line bg-ink-800 px-5 py-4 text-center"><p className="caps text-[11px] font-extrabold text-accent">Milestone {i + 1}</p><p className="mt-1 text-fg">{t}</p></div>}
              </Slot>
            ))}
          </div>
        </div>
      </Block>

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
      <Block kicker="How Spot On Top works" tone="b">
        <ol className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <li key={i} className="rounded-lg border border-line bg-ink-800 p-5 sm:p-6">
              <p className="text-xl font-extrabold text-fg">{steps[i]?.title || `Step ${i + 1}`}</p>
              {steps[i]?.text && <p className="mt-3 text-sm leading-relaxed text-fg-muted">{steps[i].text}</p>}
            </li>
          ))}
        </ol>
      </Block>

      {/* 6 · What we believe */}
      <Block kicker="What we believe" tone="a">
        <div className="grid gap-4 md:grid-cols-3">
          {['F024', 'F025', 'F026'].map((id, i) => (
            <Slot key={id} id={id} label={`Belief ${i + 1}`} note="1 line [FILL]">
              {(t) => <Card><p className="font-bold text-fg">{t}</p></Card>}
            </Slot>
          ))}
        </div>
      </Block>

      {/* 7 · Since launch (real numbers after go-live) */}
      <Block kicker="Since launch (real numbers after go-live)" tone="b">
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

      {/* 9 · Where we are: text left, map link / office photo right */}
      <Block kicker="Where we are" tone="b">
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div>
            {fillText('NEW_ABOUT_WHERE')
              ? <p className="text-sm leading-relaxed text-fg-muted">{fillText('NEW_ABOUT_WHERE')}</p>
              : <TextLines count={3} label="Text to be supplied" />}
            <p className="mt-4 text-sm leading-relaxed text-fg-muted">{fillText('F029')}</p>
          </div>
          {/* F030: office photo supplied by the owner, 15 Dec 2026 */}
          <img src={officePhoto} alt="The Spot On Top office" width={1600} height={900} loading="lazy" decoding="async" className="aspect-video w-full rounded-lg border border-line object-cover" />
        </div>
      </Block>

      {/* 10 · Closing */}
      <FinalCta id="about-cta" title={fillText('F031') || 'Ready to be seen on top?'} secondary={null} />
    </>
  );
}
