import { useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUI } from '../../../context/UIContext';
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion';
import { fillText } from '../../../content/fill';
import { cn } from '../../../utils/cn';
import { formatNumber, formatPercent } from '../../../utils/currency';
import { Skeleton } from '../../ui/AsyncState';
import { Button } from '../../ui/Button';
import { Container } from '../../ui/Container';
import { DemoBadge, DemoTag } from '../../ui/DemoBadge';
import { LiveDot } from '../../ui/LiveDot';
import { CONTACT_CLICKS_ON } from '../../../config/features';

/** Intro video (F089): the same 16:9 file on desktop and mobile. Muted, never blocks the page, can be skipped. */
export const INTRO_VIDEO = { src: '/media/spot-on-top-intro.mp4', poster: '/media/spot-on-top-intro-poster.jpg' };

function IntroVideo() {
  const reduced = usePrefersReducedMotion();
  const ref = useRef(null);
  const [skipped, setSkipped] = useState(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || skipped || reduced) return;
    video.muted = true;
    video.play().catch(() => {}); // autoplay may be refused: the poster and play button stay
  }, [skipped, reduced]);

  const skip = () => { ref.current?.pause(); setSkipped(true); setPlaying(false); };
  const play = () => { setSkipped(false); const v = ref.current; if (v) { v.currentTime = skipped ? 0 : v.currentTime; v.play().catch(() => {}); } };
  const toggleSound = () => { const v = ref.current; if (!v) return; v.muted = !v.muted; setMuted(v.muted); };

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-line bg-ink-900">
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        src={INTRO_VIDEO.src}
        poster={INTRO_VIDEO.poster}
        muted
        playsInline
        loop
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-label="Spot On Top intro video, with on-screen captions"
      />
      {!playing && (
        <button type="button" onClick={play} className="absolute inset-0 flex items-center justify-center bg-black/25" aria-label="Play the intro video">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold text-navy shadow-card"><Play className="h-6 w-6 translate-x-0.5" aria-hidden="true" /></span>
        </button>
      )}
      {playing && (
        <div className="absolute bottom-2 right-2 flex gap-2">
          <button type="button" onClick={toggleSound} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-black/60 px-3 text-[11px] font-bold text-white" aria-pressed={!muted}>
            {muted ? <VolumeX className="h-3.5 w-3.5" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {muted ? 'Sound off' : 'Sound on'}
          </button>
          <button type="button" onClick={skip} className="inline-flex h-8 items-center rounded-full bg-black/60 px-3 text-[11px] font-bold text-white">Skip</button>
        </div>
      )}
    </div>
  );
}

function Tile({ value, label }) {
  return (
    <div className="rounded-lg border border-line bg-ink-800 px-3 py-3 text-center sm:px-4">
      <p className="text-xl font-extrabold tabular tracking-[-0.02em] text-fg sm:text-2xl">{value ?? <Skeleton className="mx-auto h-[1em] w-14" />}</p>
      <p className="mt-0.5 text-[11px] text-fg-muted sm:text-xs">{label}</p>
    </div>
  );
}

function Actions({ className }) {
  const { openBooking } = useUI();
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      <Button size="lg" className="flex-1 sm:flex-none" onClick={() => openBooking()}>Book a spot</Button>
      <Button as={Link} to="/live-traffic" size="lg" variant="outline" className="flex-1 sm:flex-none">Watch live traffic</Button>
    </div>
  );
}

/** Block 1–2: headline, intro video and the live numbers (spec page 8). No price or payment word here. */
export function HomeHero({ home }) {
  const today = home?.today;
  const headline = String(fillText('F090') || 'Be Seen On Top.');
  const [first, ...rest] = headline.replace(/\.$/, '').split(' ');
  const second = rest.slice(1).join(' ');
  return (
    <section id="top" aria-labelledby="hero-title" className="relative bg-ink-950 pb-10 pt-20 sm:pt-28 lg:pb-20 lg:pt-36">
      <Container>
        <div className="grid items-center gap-5 sm:gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-14 [&>*]:min-w-0">
          <div>
            <p className="caps text-[11px] font-extrabold text-accent sm:text-xs">Interactive advertising marketplace</p>
            <h1 id="hero-title" className="mt-3 text-[40px] font-extrabold leading-[0.98] tracking-[-0.045em] text-fg sm:mt-4 sm:text-[72px] lg:text-[96px]">
              {first} {rest[0]}
              <br className="hidden sm:block" /> <span className="text-accent">{second || 'Top'}.</span>
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-fg-muted sm:mt-6 sm:text-lg lg:text-xl">
              Brands from many businesses, one audience. Every banner shows its own live views and clicks.
            </p>
            <Actions className="mt-8 hidden lg:flex" />
          </div>

          <div>
            <IntroVideo />
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
              <Tile value={today && formatNumber(today.visits)} label="visits today" />
              <Tile value={today && formatNumber(today.banner_views)} label="banner views today" />
              {CONTACT_CLICKS_ON
                ? <Tile value={today && formatNumber(today.contact_clicks)} label="contact clicks today" />
                : <Tile value={today && formatNumber(today.clicks)} label="banner clicks today" />}
              <Tile value={today && formatPercent(today.click_rate)} label="click rate today" />
            </div>
            {home?.mode === 'demo' && (
              <p className="mt-3 flex flex-wrap items-center justify-center gap-2"><DemoTag data={home} /><DemoBadge data={home} large /></p>
            )}
            <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-fg-muted" aria-live="polite">
              <LiveDot />
              <span><b className="text-fg tabular">{home ? formatNumber(home.people_now) : '…'}</b> people on the site right now</span>
              <DemoTag data={home} />
              {home?.mode === 'live' && home.live_since && <span className="text-xs text-fg-subtle">Live since {home.live_since}</span>}
            </p>
          </div>

          <Actions className="lg:hidden" />
        </div>
      </Container>
    </section>
  );
}
