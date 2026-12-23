import { SITE } from '../../../config/site';
import { FOUNDING_PARTNER_LOGOS } from '../../../content/pageContent';
import founderPhoto from '../../../assets/images/founder-avatar.svg';
import { Fill } from '../../ui/Fill';
import { Section } from '../../ui/Section';

/** Block 5: Founding Partners, founder note, company line (spec page 11). Logos only for partners who gave written consent. */
export function Trust() {
  const logos = FOUNDING_PARTNER_LOGOS;
  return (
    <Section id="trust" tone={900} aria-labelledby="trust-title" className="overflow-x-clip !py-10 sm:!py-14 lg:!py-20">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-start lg:gap-10 [&>*]:min-w-0">
        <div>
          <p className="caps text-[11px] font-extrabold text-accent sm:text-xs">Why trust us</p>
          <h2 id="trust-title" className="mt-3 text-[30px] font-extrabold leading-[1.08] tracking-[-0.035em] text-fg sm:text-[40px] lg:text-[48px]">Founding Partners</h2>
          <ul className="mt-5 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-3 xl:grid-cols-6" aria-label="Founding Partner logos">
            {logos.length
              ? logos.map((l) => (
                <li key={l.name} className="flex h-14 items-center justify-center rounded-lg border border-line bg-ink-800 p-2 sm:h-20 sm:p-3">
                  <img src={l.src} alt={l.name} className="max-h-full max-w-full object-contain" loading="lazy" />
                </li>
              ))
              : Array.from({ length: 6 }, (_, i) => (
                // Partner logos are not in yet: each tile says "Coming soon" on a soft yellow wash.
                <li key={i} className="flex h-14 flex-col items-center justify-center gap-1 rounded-lg border border-gold/40 bg-gradient-to-br from-gold/20 via-gold/5 to-transparent px-2 text-center sm:h-20">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                  <span className="caps text-[11px] font-extrabold leading-tight text-accent">Coming soon</span>
                </li>
              ))}
          </ul>
        </div>
        <div>
          <div className="flex items-center gap-4 rounded-lg border border-line bg-ink-800 p-4 sm:gap-5 sm:p-5">
            <img src={founderPhoto} alt="Hemant Mehta, Founder" width={800} height={800} loading="lazy" decoding="async" className="h-20 w-20 shrink-0 rounded-full border border-line object-cover object-top sm:h-24 sm:w-24" />
            <div className="min-w-0">
              <Fill id="F007" className="font-extrabold text-fg" />
              <Fill id="F093" className="mt-1 whitespace-pre-line text-sm text-fg-muted" placeholderClassName="mt-2 !items-start !py-3 !text-left" />
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-fg-muted">
            A product of {SITE.company} · {SITE.address} · <a href={`mailto:${SITE.emails.sales}`} className="text-fg hover:text-accent">{SITE.emails.sales}</a>
          </p>
        </div>
      </div>
    </Section>
  );
}
