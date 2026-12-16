import { BrandDirectory } from '../components/sections/BrandDirectory';
import { usePageMeta } from '../components/page/PageParts';

/** /brands: "See all brands", opened from the live banner board (spec page 17). Not in the main menu. */
export function BrandsPage() {
  usePageMeta('All brands', 'Every brand on Spot On Top, with its live views and clicks.');
  return <div className="pt-16 lg:pt-20"><BrandDirectory /></div>;
}
