import { useEffect, useRef } from 'react';
import { trackImpression } from '../utils/analytics';

/**
 * Counts one banner view when the banner is at least 50% visible for 1 second (spec section 12),
 * once per banner per page view. Returns a ref for the banner element.
 */
export function useBannerImpression(bannerId) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !bannerId || typeof IntersectionObserver === 'undefined') return undefined;
    let timer = 0;
    let done = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (done) return;
        if (entry.intersectionRatio >= 0.5) {
          if (!timer) timer = window.setTimeout(() => { done = true; trackImpression(bannerId); observer.disconnect(); }, 1000);
        } else if (timer) {
          window.clearTimeout(timer);
          timer = 0;
        }
      },
      { threshold: [0, 0.5, 1] },
    );
    observer.observe(node);
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, [bannerId]);
  return ref;
}
