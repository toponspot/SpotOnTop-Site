/**
 * One list of menu names, used by BOTH the header and the footer, so they never disagree.
 * Final build spec v2, section 4: six main-menu pages. Banners, Pricing, Join and Community are no longer menu items.
 * The legal pages sit in a separate bar in the footer, never in the main menu.
 */
export const MAIN_MENU = [
  { to: '/', label: 'Home' },
  { to: '/connect', label: 'Connect' },
  { to: '/commercial-terms', label: 'Commercial Terms' },
  { to: '/about', label: 'About Us' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact Us' },
];

export const NAV_LINKS = MAIN_MENU;

/** The footer repeats the main menu. */
export const FOOTER_LINKS = MAIN_MENU;

/** Real pages (not scroll sections): the separate legal bar. */
export const LEGAL_LINKS = [
  { to: '/terms', label: 'Terms & Conditions' },
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/disclaimer', label: 'Disclaimer' },
];
