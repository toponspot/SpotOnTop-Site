/* Input cleaning used before anything is saved. */

/** Text: remove control characters, trim, cut to `max` characters. */
const clean = (v, max = 300) => (v == null ? '' : String(v)).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

/** Quote lines exactly as the visitor saw them on the site: [{ label, amount }] (amount null = "as applicable", negative = discount). */
const cleanLines = (a) => (Array.isArray(a) ? a : []).slice(0, 14)
  .map((x) => ({ label: clean(x && x.label, 90), amount: x && x.amount != null && isFinite(+x.amount) ? +x.amount : null }))
  .filter((x) => x.label);

/** Only http(s) links are kept; anything else becomes empty. */
const cleanUrl = (u) => { u = clean(u, 200); return /^https?:\/\/[^\s]+$/i.test(u) ? u : ''; };

/** A #RRGGBB colour, or the brand yellow. */
const cleanColour = (c) => (/^#[0-9a-fA-F]{6}$/.test(c || '') ? c : '#FFC72C');

module.exports = { clean, cleanLines, cleanUrl, cleanColour };
