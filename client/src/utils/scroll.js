/**
 * Sections of the Home page (final build spec v2, section 6). Each one is reachable at /<id>.
 * 'live-traffic', 'community-pick' and 'faq' keep their old ids, so existing links still land on the right block.
 */
export const SECTION_IDS = ['banners', 'live-traffic', 'trust', 'community-pick', 'faq', 'get-started'];

/**
 * Sections that left Home (spec page 17, "What leaves Home, and where it goes"). Old links such as /pricing,
 * /#quote-builder or goToSection('quote-builder') land on the section's new page.
 */
export const MOVED_SECTIONS = {
  'how-it-works': '/commercial-terms#how-booking',
  pricing: '/commercial-terms#pricing',
  'quote-builder': '/commercial-terms#quote-builder',
  spots: '/banners',
  'banner-board': '/banners',
  brands: '/brands',
  'banner-panel': '/banner-submit',
  join: '/connect#join',
};

export function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** "faq" → "/faq"; "pricing" → "/commercial-terms#pricing" (its new page). */
export function pathForSection(id) {
  if (SECTION_IDS.includes(id)) return id === 'banners' ? '/banners' : `/${id}`;
  return MOVED_SECTIONS[id] ?? `/${id}`;
}

/** "/faq/" → "faq". Returns '' for "/" or an unknown path. */
export function sectionFromPath(pathname) {
  let id = pathname.replace(/^\/+|\/+$/g, '');
  try {
    id = decodeURIComponent(id);
  } catch {
    return '';
  }
  return SECTION_IDS.includes(id) ? id : '';
}

/** Scrolls the page to a section. Only scrolls; changing the URL is the router's job. */
export function scrollToElement(id, behavior = 'smooth') {
  const target = document.getElementById(id);
  if (!target) return false;
  target.scrollIntoView({ behavior: prefersReducedMotion() && behavior === 'smooth' ? 'auto' : behavior, block: 'start' });
  return true;
}
