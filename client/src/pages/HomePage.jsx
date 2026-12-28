import { useState } from 'react';
import { Countdown } from '../components/sections/Countdown';
import { FinalCta } from '../components/sections/home/FinalCta';
import { HomeHero } from '../components/sections/home/HomeHero';
import { LiveBoard } from '../components/sections/home/LiveBoard';
import { TrafficWorks } from '../components/sections/home/TrafficWorks';
import { VoteAndFaq } from '../components/sections/home/VoteAndFaq';
import { useHomeData } from '../hooks/useHomeData';

/**
 * Home, final build spec v2 (section 6): the proof page. Top to bottom:
 * 1 top bar · 2 hero (video + live numbers) · 3 countdown (hides itself on 1 Feb 2027) · 4 live banner board ·
 * 5 how the traffic works · 6 weekly vote report · 7 FAQ · 8 final call to action · 9 footer.
 * "Why trust us" (Founding Partners + founder card, home/Trust.jsx) was taken off Home in the Dec 2026 update.
 * Everything about money (prices, quote builder, payment) is on /commercial-terms, never here.
 *
 * One data object per page load (useHomeData): the hero tiles, the board totals and the graphs all read it,
 * so they always show the same value for the same thing.
 */
export function HomePage() {
  const [range, setRange] = useState(7);
  const { data: home } = useHomeData(range);
  return (
    <>
      <HomeHero home={home} />
      <Countdown className="bg-section-b" />
      <LiveBoard home={home} />
      <TrafficWorks home={home} range={range} onRange={setRange} />
      <VoteAndFaq />
      <FinalCta />
    </>
  );
}
