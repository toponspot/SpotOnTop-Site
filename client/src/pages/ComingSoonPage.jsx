import { Link } from 'react-router-dom';
import { PageHero, usePageMeta } from '../components/page/PageParts';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { FacilityIcon } from '../components/ui/FacilityIcons';

/**
 * Placeholder pages for the facilities that are being built. They are not in the menu or linked from the site; they only
 * hold the address. No dates, prices or numbers here until the owner decides.
 */
export const COMING_SOON = {
  coupons: { title: 'Coupons', icon: 'coupons', heading: 'Coupons from brands' },
  creators: { title: 'Creators', icon: 'creators', heading: 'Influencer section' },
  community: { title: 'Community', icon: 'community', heading: 'Founder chat rooms' },
  news: { title: 'News', icon: 'news', heading: 'Business and price news' },
  app: { title: 'App', icon: 'app', heading: 'The Spot On Top app' },
};

export function ComingSoonPage({ id }) {
  const page = COMING_SOON[id];
  usePageMeta(page.title, `${page.heading}: coming soon on Spot On Top.`);
  return (
    <PageHero kicker="New facility" title={page.heading}>
      <FacilityIcon name={page.icon} className="mt-8 h-24 w-24 text-fg" />
      <p className="mt-6"><Badge tone="soon">Coming soon</Badge></p>
      <p className="mt-4 max-w-xl leading-relaxed text-fg">We are building this for shopkeepers and brands in India and the USA.</p>
      <Button as={Link} to="/" variant="outline" className="mt-8">Back to Home</Button>
    </PageHero>
  );
}
