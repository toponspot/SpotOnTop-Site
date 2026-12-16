import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { newPageView } from '../../utils/analytics';

/** Starts a new "page view" on every route change, so a banner can count one view per page view. */
export function RouteTracker() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    newPageView();
  }, [pathname]);
  return null;
}
