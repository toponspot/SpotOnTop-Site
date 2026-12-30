import { ArrowRight, Eye, MousePointerClick } from 'lucide-react';
import { Link } from 'react-router-dom';
import harlowBanner from '../../../assets/images/harlow-pine-banner.webp';
import { useUI } from '../../../context/UIContext';
import { DEMO_BOARD } from '../../../demo-data/home';
import { splitTotal } from '../../../demo-data/statsEngine';
import { useApiQuery } from '../../../hooks/useApiQuery';
import { useBannerImpression } from '../../../hooks/useBannerImpression';
import { trackClick } from '../../../utils/analytics';
import { catalogByCode } from '../../../utils/catalog';
import { cn } from '../../../utils/cn';
import { formatNumber, formatPercent } from '../../../utils/currency';
import { inkOn } from '../../ui/LiveBanner';
import { DemoBadge } from '../../ui/DemoBadge';
import { Section } from '../../ui/Section';

const MAX_CARDS = 5; // + the "Your brand here" slot = 6 cards, then "See all"
const STATUS_TONE = { Demo: 'bg-sun text-night', Live: 'bg-brand text-on-brand', Scheduled: 'bg-night text-on-brand', Ended: 'bg-ink-750 text-fg-muted' };
const shortDate = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '');
const isoIn = (days) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

/** Demo Founding Partners (demo mode, no real banner yet): their numbers are today's demo totals split between them. */
function demoCards(today) {
  const views = splitTotal(today?.banner_views ?? 0, DEMO_BOARD.map((b) => b.share));
  const clicks = splitTotal(today?.clicks ?? 0, DEMO_BOARD.map((b) => b.share));
  return DEMO_BOARD.map((b, i) => ({
    ...b, image: b.image === 'harlow' ? harlowBanner : '', status: 'Live', foundingPartner: true,
    endDate: isoIn(b.endInDays), viewsToday: views[i], clicksToday: clicks[i], demo: true,
  }));
}

function BannerCard({ banner, demo }) {
  const ref = useBannerImpression(banner.id);
  const accent = banner.accent || '#7B2FF7';
  const ink = banner.image ? '#FFFFFF' : inkOn(accent);
  const views = banner.viewsToday ?? 0, clicks = banner.clicksToday ?? 0;
  const catalog = catalogByCode(banner.catalog);
  // Sample banners must never look like a real client. A real banner keeps its own status and tag.
  const badge = banner.demo ? 'Demo' : banner.status;
  const visual = (
    <div className="relative aspect-[16/7] overflow-hidden" style={{ background: banner.image ? '#111' : `linear-gradient(135deg, ${accent}, ${accent}CC)`, color: ink }}>
      {banner.image && <img src={banner.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
      {banner.image && <span className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/5" aria-hidden="true" />}
      <span className={cn('absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold', STATUS_TONE[badge] || STATUS_TONE.Live)}>
        {badge === 'Live' && <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />}
        {badge?.toUpperCase()}
      </span>
      <div className="relative flex h-full flex-col justify-end p-4">
        <p className="caps text-[10px] font-extrabold opacity-85">{banner.demo ? 'Sample banner' : banner.foundingPartner ? 'Founding Partner' : 'Sponsored'}</p>
        <h3 className="mt-1 text-xl font-extrabold leading-tight tracking-[-0.02em] sm:text-2xl">{banner.brandName}</h3>
        <p className="mt-0.5 line-clamp-1 text-xs opacity-90">{banner.pitch}</p>
      </div>
    </div>
  );
  return (
    <article ref={ref} className="flex w-[82vw] max-w-[340px] shrink-0 snap-start flex-col overflow-hidden rounded-lg border border-line bg-ink-800 shadow-card sm:w-auto sm:max-w-none">
      {banner.website ? (
        <a href={banner.website} target="_blank" rel="noopener noreferrer sponsored" onClick={() => trackClick(banner.id)} aria-label={`${banner.brandName}, opens the brand's website`}>{visual}</a>
      ) : visual}
      <div className="flex flex-1 flex-col gap-2 px-4 py-3">
        {catalog && <p className="text-xs text-fg-subtle">{catalog.name}</p>}
        <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-muted">
          <div className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" aria-hidden="true" /><dt className="sr-only">Views today</dt><dd><b className="text-fg tabular">{formatNumber(views)}</b> views</dd></div>
          <div className="flex items-center gap-1"><MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" /><dt className="sr-only">Clicks today</dt><dd><b className="text-fg tabular">{formatNumber(clicks)}</b> clicks</dd></div>
          <div><dt className="sr-only">Click rate today</dt><dd><b className="text-fg tabular">{views ? formatPercent(clicks / views) : '0.0%'}</b> rate</dd></div>
        </dl>
        <p className="mt-auto flex items-center justify-between text-xs text-fg-subtle">
          <span>Today{demo ? ' · Sample data · demo' : ''}</span>
          {banner.status === 'Scheduled' && banner.startDate ? <span>from {shortDate(banner.startDate)}</span> : banner.endDate ? <span>till {shortDate(banner.endDate)}</span> : null}
        </p>
      </div>
    </article>
  );
}

function YourBrandHere({ extra }) {
  const { openBooking } = useUI();
  return (
    <button
      type="button"
      onClick={() => openBooking()}
      className="sot-slot flex min-h-[220px] w-[82vw] max-w-[340px] shrink-0 snap-start flex-col items-center justify-center rounded-lg border-2 border-dashed border-line-strong bg-ink-800 px-6 text-center transition-colors hover:bg-ink-750 sm:w-auto sm:max-w-none"
    >
      <span className="caps text-sm font-extrabold text-accent">Your brand here</span>
      <span className="mt-1 text-sm text-fg-muted">Empty slot · Book this spot</span>
      {extra && <span className="mt-3 rounded-full border border-brand/70 px-3 py-1 text-xs font-bold text-accent">{extra}</span>}
    </button>
  );
}

/** Block 3: the live banner board (spec page 9). Prices and the quote builder are NOT here. */
export function LiveBoard({ home }) {
  const board = useApiQuery('bannerBoard', {}, { pollInterval: 60000 });
  const mode = home?.mode ?? board.data?.mode ?? 'demo';
  const real = board.data?.banners ?? [];
  let cards;
  if (mode === 'live') cards = real;
  else if (real.length) {
    // Demo mode with real banners: demo numbers only (never mixed with real ones), split between them.
    const v = splitTotal(home?.today?.banner_views ?? 0, real.map(() => 1)), c = splitTotal(home?.today?.clicks ?? 0, real.map(() => 1));
    cards = real.map((b, i) => ({ ...b, viewsToday: v[i], clicksToday: c[i] }));
  } else cards = demoCards(home?.today);
  const shown = cards.slice(0, MAX_CARDS);
  const liveCount = cards.filter((b) => b.status === 'Live').length;
  const demo = mode !== 'live';
  const empty = mode === 'live' && cards.length === 0;

  return (
    <Section id="banners" tone={900} aria-labelledby="board-title" className="overflow-x-clip !py-10 sm:!py-14 lg:!py-20">
      <p className="caps flex items-center gap-2 text-[11px] font-extrabold text-accent sm:text-xs">
        <span className="h-2 w-2 rounded-full animate-pulse-dot bg-brand" aria-hidden="true" /> Live banner board
      </p>
      <h2 id="board-title" className="mt-3 text-[30px] font-extrabold leading-[1.08] tracking-[-0.035em] text-fg sm:text-[40px] lg:text-[48px]">Brands being seen right now</h2>

      <div className="-mx-5 mt-5 flex sm:mt-8 snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {shown.map((banner) => <BannerCard key={banner.ref || banner.id} banner={banner} demo={demo} />)}
        <YourBrandHere extra={empty ? 'Founding Partner places open' : undefined} />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-fg-muted">
        {!empty && home?.today && (
          <span>
            {liveCount} live banner{liveCount === 1 ? '' : 's'} · {formatNumber(home.today.banner_views)} views · {formatNumber(home.today.clicks)} clicks today
          </span>
        )}
        {empty && <span>No banner is live yet. Founding Partner places are open.</span>}
        <DemoBadge data={demo ? { mode: 'demo' } : null} large />
        <Link to="/brands" className="ml-auto inline-flex items-center gap-1 font-bold text-accent hover:underline">
          See all brands <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </Section>
  );
}
