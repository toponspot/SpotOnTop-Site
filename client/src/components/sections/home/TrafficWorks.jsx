import { ArrowDown } from 'lucide-react';
import { CITY_SPLIT, STATS_CONFIG } from '../../../demo-data/stats';
import { HOME_SOURCE_SPLIT } from '../../../demo-data/home';
import { catalogBySlug, catalogIcon } from '../../../utils/catalog';
import { formatNumber } from '../../../utils/currency';
import { DemoBadge } from '../../ui/DemoBadge';
import { Globe } from '../../ui/Globe';
import { Section } from '../../ui/Section';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { TrafficChart } from './TrafficChart';

const RANGES = [{ value: 7, label: '7 days' }, { value: 30, label: '30 days' }, { value: 90, label: '90 days' }];
const SOURCE_LABEL = Object.fromEntries([...HOME_SOURCE_SPLIT.map((s) => [s.name, s.label]), ['linkedin', 'LinkedIn'], ['other', 'Other']]);
const SOURCE_BAR = { google: 'bg-gold', meta: 'bg-iris', instagram: 'bg-[#E1306C]', direct: 'bg-fg-subtle', linkedin: 'bg-[#0A66C2]', other: 'bg-ink-750' };

/** The globe keeps its existing animation; cities come from the demo split (the live data has no city detail). */
const GLOBE_CITIES = ['india', 'usa'].flatMap((market) =>
  CITY_SPLIT[market].filter((c) => c.name !== 'Others').map((c) => ({ name: c.name, market, share: Math.round(c.pct * (market === 'india' ? STATS_CONFIG.indiaShare : STATS_CONFIG.usaShare)) })));

/** Block 4: how the traffic works (spec page 10). The source split is always shown, so ad-driven traffic is disclosed. */
export function TrafficWorks({ home, range, onRange }) {
  const sources = home?.sources ?? [];
  const interests = (home?.interests ?? []).filter((i) => i.pct > 0).slice(0, 6);
  const country = (code) => home?.countries?.find((c) => c.code === code)?.pct;
  const days = home?.range ?? range;
  return (
    <Section id="live-traffic" tone={800} aria-labelledby="traffic-title" className="!py-10 sm:!py-14 lg:!py-20">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 [&>*]:min-w-0">
        <div>
          <p className="caps text-[11px] font-extrabold text-accent sm:text-xs">How the traffic works</p>
          <h2 id="traffic-title" className="mt-3 text-[30px] font-extrabold leading-[1.08] tracking-[-0.035em] text-fg sm:text-[40px] lg:text-[48px]">
            Many audiences.
            <br />
            One site. Every banner seen.
          </h2>

          <ul className="mt-5 flex flex-wrap gap-2 sm:mt-8" aria-label="Where visitors come from">
            {(sources.length ? sources : HOME_SOURCE_SPLIT).map((s) => (
              <li key={s.name} className="rounded-full border border-line bg-ink-800 px-3 py-1.5 text-[13px] font-bold text-fg sm:px-4 sm:py-2 sm:text-sm">
                {SOURCE_LABEL[s.name] || s.name}{s.pct !== undefined && sources.length ? <span className="ml-1.5 font-semibold text-accent tabular">{s.pct}%</span> : null}
              </li>
            ))}
          </ul>
          <ArrowDown className="ml-4 mt-2 h-4 w-4 text-accent sm:mt-3 sm:h-5 sm:w-5" aria-hidden="true" />
          <p className="mt-2 inline-block rounded-lg border border-line bg-ink-800 px-4 py-2.5 text-base font-extrabold text-fg sm:mt-3 sm:px-5 sm:py-3 sm:text-lg">SpotOnTop.com → all banners</p>

          {sources.length > 0 && (
            <div className="mt-5 sm:mt-6">
              <p className="caps text-[11px] font-extrabold text-accent">Source split · last {days} days</p>
              <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-ink-750" role="img" aria-label={sources.map((s) => `${SOURCE_LABEL[s.name] || s.name} ${s.pct}%`).join(', ')}>
                {sources.map((s) => <span key={s.name} className={SOURCE_BAR[s.name] || 'bg-fg-subtle'} style={{ width: `${s.pct}%` }} />)}
              </div>
              <p className="mt-2 text-xs text-fg-subtle">Paid ads (Google, Meta) bring part of this traffic. We always show the split.</p>
            </div>
          )}

          <div className="mt-6 sm:mt-8">
            <p className="caps text-[11px] font-extrabold text-accent">Traffic by interest · last {days} days</p>
            <ul className="mt-3 space-y-2">
              {interests.map((i) => {
                const c = catalogBySlug(i.slug);
                return (
                  <li key={i.slug} className="grid grid-cols-[minmax(0,13rem)_1fr_auto] items-center gap-3 text-sm">
                    <span className="flex items-center gap-2 truncate text-fg">
                      {c && <img src={catalogIcon(c)} alt="" className="h-5 w-5 rounded" loading="lazy" />}
                      {c ? c.name : 'General'}
                    </span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-ink-750"><span className="block h-full rounded-full bg-gold-bar" style={{ width: `${i.pct}%` }} /></span>
                    <span className="w-10 text-right font-bold text-fg tabular">{i.pct}%</span>
                  </li>
                );
              })}
              {!interests.length && <li className="text-sm text-fg-subtle">No visits with a catalog tag yet.</li>}
            </ul>
            <DemoBadge data={home} large className="mt-3" />
          </div>
        </div>

        <div className="rounded-lg border border-line bg-ink-800 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="caps text-[11px] font-extrabold text-accent">Live traffic · India ⇄ USA</p>
            <DemoBadge data={home} large />
          </div>
          <div className="mt-3 grid grid-cols-[minmax(0,7.5rem)_1fr] items-center gap-4 sm:mt-4 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Globe cities={GLOBE_CITIES} showLabels={false} className="mx-auto w-full max-w-[260px]" />
            <div className="text-sm text-fg-muted">
              <p><b className="text-2xl font-extrabold text-fg tabular">{home ? formatNumber(home.people_now) : '…'}</b> people now</p>
              {country('IN') !== undefined && (
                <p className="mt-1"><b className="text-accent tabular">{country('IN')}%</b> India · <b className="text-iris-ink tabular">{country('US') ?? 0}%</b> USA</p>
              )}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 sm:mt-6">
            <p className="caps text-[11px] font-extrabold text-accent">Traffic · last {days} days</p>
            <SegmentedControl options={RANGES} value={range} onChange={onRange} label="Traffic period" size="sm" />
          </div>
          <TrafficChart series={home?.series ?? []} rangeLabel={`last ${days} days`} />
        </div>
      </div>
    </Section>
  );
}
