/* Fixed business values shared by models, controllers and templates. */

// Stages of a quote request or waitlist signup in the admin panel.
const LEAD_STATUSES = ['New', 'Contacted', 'Quote sent', 'Approved', 'Won', 'Lost'];

// Banner lifecycle: Submitted → In review → Approved (payment mail) → Paid (marked by hand) → Live.
const BANNER_STATUSES = ['Submitted', 'In review', 'Changes requested', 'Approved', 'Paid', 'Live', 'Rejected', 'Ended'];

// Banner placements: id → [name, monthly price in INR before GST]. The server's price list is the one that counts.
const PLACEMENTS = {
  'home-top': ['Home top banner', 40000],
  'home-middle': ['Home middle banner', 55000],
  'article-inline': ['Article inline', 22000],
  'newsletter': ['Newsletter mention', 12000],
  'founder-story': ['Founder story', 40000],
  'report': ['Monthly report mention', 12000],
  // Category page banner: sold on the site at the same rate as before (src/config/pricing.json "category"). Added so an
  // enquiry for it can become a banner; the price itself is unchanged.
  'category': ['Category page banner', 55000],
};

// Default number of spaces per placement (overridden by SLOTS in .env).
const DEFAULT_SLOTS = { 'home-top': 1, 'home-middle': 2, 'article-inline': 4, 'newsletter': 4, 'founder-story': 2, 'report': 4, 'category': 2 };

// A space counts as taken once its banner is approved (held for the brand), paid or live.
const SPACE_TAKEN_STATUSES = ['Approved', 'Paid', 'Live'];

// Reference prefixes (spec section 1). Existing: SOT-Q quote enquiry, SOT-W waitlist, SOT-B banner. New: SOT-BR brand,
// SOT-P payment, SOT-M member (phase 2). SOT-C = Contact Us message (not in the spec list; chosen so no prefix is reused).
const REF_PREFIX = { quote: 'SOT-Q-', waitlist: 'SOT-W-', contact: 'SOT-C-', banner: 'SOT-B-', brand: 'SOT-BR-', payment: 'SOT-P-', member: 'SOT-M-' };

// Book-a-spot popup choices (spec section 9).
const ENQUIRY_PLACEMENTS = ['home-top', 'home-middle', 'category', 'article-inline', 'newsletter', 'founder-story'];
const ENQUIRY_DURATIONS = [1, 3, 6, 12];
const AUDIENCES = { IN: 'India', US: 'USA', BOTH: 'India and USA' };
const COUNTRIES = { IN: 'India', US: 'USA', OT: 'Other' };

/** GSTIN format: 2-digit state code, PAN (5 letters, 4 digits, 1 letter), entity number, Z, check character. */
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

module.exports = { LEAD_STATUSES, BANNER_STATUSES, PLACEMENTS, DEFAULT_SLOTS, SPACE_TAKEN_STATUSES, REF_PREFIX, ENQUIRY_PLACEMENTS, ENQUIRY_DURATIONS, AUDIENCES, COUNTRIES, GSTIN_RE };
