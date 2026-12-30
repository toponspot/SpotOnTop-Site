/**
 * ════════════════════════════════════════════════════════════════════════
 *  SITE FACTS · company, emails, social accounts, legal details
 * ════════════════════════════════════════════════════════════════════════
 *  The footer, the three legal pages and the form emails read from here.
 *  When the owner sends the real details, fill them in HERE and nowhere else.
 *
 *  A social link left as '' is shown greyed-out and is NOT clickable, so the
 *  live site never has a dead "#" link. Paste the full https:// profile URL.
 */
export const SITE = {
  name: 'Spot On Top',
  domain: 'spotontop.com',
  url: 'https://spotontop.com',
  company: 'Orator Hype Private Limited',
  address: 'Kanji Moraji Bldg, 9 Keshavji Naik Rd, Mumbai 400009',
  country: 'India',
  year: 2026,
  legalUpdated: '28 November 2026',
  legalVersion: '0.9 (draft)', // F081 / F083 / F085: the lawyer sets the date and version

  emails: {
    sales: 'sales@spotontop.com', // sales enquiries (listed first: the CEO address is public and gets spam)
    ceo: 'ceo@spotontop.com', // partnerships and press
  },

  /** Terms and Privacy "Grievance officer" line (F087). Decided 14 Dec 2026; temporary until the lawyer reviews. */
  grievanceOfficer: 'Aryan, Director, Orator Hype Private Limited (sales@spotontop.com), reply within 48 hours',

  /** TODO (owner will send): optional, shown in the footer when filled. */
  registration: { gst: '', cin: '' },

  /** TODO (owner will send): real profile URLs. Use "Aryan" or "Founder" for the founder links, never the legal name. */
  social: {
    // Company LinkedIn (supplied 15 Dec 2026) uses the public page URL, not the /admin/dashboard/ link, which only admins can open.
    // Facebook and Instagram links removed for now (owner, 23 Dec 2026): icons still show, unlinked. Paste the URLs here to link them again.
    // YouTube added in the rebrand (Dec 2026): the owner still has to send the channel URL.
    company: { linkedin: 'https://www.linkedin.com/company/146939245/', facebook: '', instagram: '', youtube: '' },
    // Hemant Mehta's personal LinkedIn (supplied 15 Dec 2026): a person's profile, so it sits under founder.
    founder: { linkedin: 'https://www.linkedin.com/in/hemant-mehta-517316448/', instagram: '', facebook: '' },
  },
};

/** Shows "Draft for legal review before publishing" on the legal pages. Set to false after the lawyer approves the text. */
export const LEGAL_DRAFT = true;

/** The one-line demo-data note shown under the footer (and used in the legal pages). */
export const DEMO_NOTE = 'Figures marked “Sample data · demo” are demonstration figures, not live results.';
