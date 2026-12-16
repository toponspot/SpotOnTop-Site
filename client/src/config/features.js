/**
 * Feature switches for launch (21 Dec 2026). Change a value here and rebuild.
 *
 * CONTACT_CLICKS_ON
 *   The spec's "contact clicks today" tile counts taps on a banner's Show contact / WhatsApp / Call button.
 *   Live banners have no public contact button yet (the phone field comes with the P1 advertiser edit link),
 *   so in live mode that tile would always show 0. Until then the hero shows "banner clicks today".
 *   When banners get a contact button, call trackContactClick(banner.id) from utils/analytics.js on tap and set this to true.
 *
 * ONLINE_PAYMENTS_ON
 *   false = enquiry-only mode: a brand sends an enquiry and the team replies. UPI / Razorpay details are hidden
 *   on the site, and approving a banner does not email "how to pay". Set to true (and BOOKING_MODE=payments on the
 *   backend) once the company bank account, UPI ID + QR and Razorpay account are ready.
 */
export const CONTACT_CLICKS_ON = false;
export const ONLINE_PAYMENTS_ON = false;
