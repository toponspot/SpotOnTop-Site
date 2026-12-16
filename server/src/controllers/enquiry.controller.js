/* Book-a-spot popup (POST /api/enquiry), Contact Us form (POST /api/contact) and the 52 catalogs (GET /api/catalog).
   Final build spec sections 9 and 15. No price is calculated or shown here: the team sends the quote later. */
const config = require('../config');
const { PLACEMENTS, ENQUIRY_PLACEMENTS, ENQUIRY_DURATIONS, AUDIENCES, COUNTRIES, GSTIN_RE } = require('../config/constants');
const Lead = require('../models/lead.model');
const Account = require('../models/brandAccount.model');
const Catalog = require('../models/catalog.model');
const { clean, cleanUrl } = require('../utils/sanitize');
const { isEmail } = require('../utils/validators');
const { now } = require('../utils/time');
const { sendMail } = require('../services/mail.service');
const { pushToCrm } = require('../services/crm.service');
const { saveImage } = require('../services/upload.service');
const emails = require('../templates/finalBuildEmails');

const tracking = (b) => ({ utm_source: clean(b.utm_source, 80), utm_medium: clean(b.utm_medium, 80), utm_campaign: clean(b.utm_campaign, 120), referrer: clean(b.referrer, 300), page: clean(b.page, 300) });
const bad = (res, error, field) => res.status(400).json({ ok: false, error, field });

/** GET /api/catalog */
function catalog(req, res) {
  res.json({ ok: true, catalog: Catalog.list() });
}

/** POST /api/enquiry: draft brand (no brand ID yet) + enquiry SOT-Q-nnnn, then emails the visitor and sales. */
function createEnquiry(req, res) {
  const b = req.body || {};
  const brandName = clean(b.brand_name, 120), companyName = clean(b.company_name, 160);
  if (brandName.length < 2) return bad(res, 'Please enter your brand name.', 'brand_name');
  if (companyName.length < 2) return bad(res, 'Please enter the company (legal) name.', 'company_name');
  const main = Catalog.findByCode(clean(b.catalog_main, 4));
  if (!main) return bad(res, 'Please choose a catalog.', 'catalog_main');
  const second = b.catalog_second ? Catalog.findByCode(clean(b.catalog_second, 4)) : null;
  if (second && second.code === main.code) return bad(res, 'The second catalog must be different from the main one.', 'catalog_second');
  const country = COUNTRIES[b.country] ? b.country : '';
  if (!country) return bad(res, 'Please choose a country.', 'country');
  let gstin = clean(b.gstin, 20).toUpperCase().replace(/\s+/g, '');
  if (country !== 'IN') gstin = ''; // USA / Other brands have no GST
  if (gstin && !GSTIN_RE.test(gstin)) return bad(res, 'That GST number does not look right (15 characters, e.g. 27ABCDE1234F1Z5). You can also leave it empty.', 'gstin');
  if (!ENQUIRY_PLACEMENTS.includes(b.placement)) return bad(res, 'Please choose where the banner should appear.', 'placement');
  const months = parseInt(b.duration_months, 10);
  if (!ENQUIRY_DURATIONS.includes(months)) return bad(res, 'Please choose how long.', 'duration_months');
  if (!AUDIENCES[b.audience]) return bad(res, 'Please choose the audience.', 'audience');
  const mode = b.banner_mode === 'custom' ? 'custom' : 'upload';
  const name = clean(b.name, 120), email = clean(b.email, 160).toLowerCase();
  if (!name) return bad(res, 'Please enter your name.', 'name');
  if (!isEmail(email)) return bad(res, 'Please enter a valid work email.', 'email');
  if (!b.consent) return bad(res, 'Please tick the box to agree to the Terms and Privacy Policy.', 'consent');
  let bannerFile = '';
  if (mode === 'upload' && b.banner_image) { try { bannerFile = saveImage(b.banner_image); } catch (e) { return bad(res, e.message, 'banner_image'); } }

  const website = cleanUrl(b.website), phone = clean(b.phone, 30), demo = config.demoMode ? 1 : 0;
  const accountId = Account.create({ brand_name: brandName, company_name: companyName, gstin, country, website, catalog_main: main.code, catalog_second: second ? second.code : '', contact_name: name, contact_email: email, contact_phone: phone, is_demo: demo });
  const lead = Lead.create({
    type: 'quote', origin: 'book_popup', name, email, phone, company: companyName, role: '', brand_name: brandName,
    placement: PLACEMENTS[b.placement][0], duration_months: months, audience: AUDIENCES[b.audience], extras: '[]', currency: country === 'IN' ? 'INR' : 'USD',
    subtotal: 0, discount: 0, gst: 0, total: 0, founding_rate: 0, message: clean(b.message, 500), consent_at: now(), is_demo: demo,
    brand_account_id: accountId, catalog_main: main.code, catalog_second: second ? second.code : '', gstin, country, website, banner_mode: mode, banner_file: bannerFile,
    ...tracking(b),
  });
  res.json({ ok: true, ref: lead.ref });

  const account = Account.findById(accountId), catalogs = { main: main.name, second: second ? second.name : '' };
  const l = { ...lead, placement: b.placement, audience: b.audience };
  const toVisitor = emails.enquiryReceived({ lead: l, account, catalogs }), toTeam = emails.enquiryTeam({ lead: l, account, catalogs });
  sendMail(email, toVisitor.subject, toVisitor.html);
  sendMail(config.notifyTo, toTeam.subject, toTeam.html);
  pushToCrm({ ...lead, catalog: catalogs });
}

/** POST /api/contact: saves the message as SOT-C-nnnn (shown in the admin panel) and emails sales and the visitor. */
function createContact(req, res) {
  const b = req.body || {};
  const name = clean(b.name, 120), email = clean(b.email, 160).toLowerCase(), message = clean(b.message, 2000);
  if (!name) return bad(res, 'Please enter your name.', 'name');
  if (!isEmail(email)) return bad(res, 'Please enter a valid email.', 'email');
  if (message.length < 2) return bad(res, 'Please write a short message.', 'message');
  if (!b.consent) return bad(res, 'Please tick the box to agree to the Privacy Policy.', 'consent');
  const lead = Lead.create({
    type: 'contact', origin: 'contact', name, email, phone: clean(b.phone, 30), company: clean(b.company, 160), role: clean(b.role, 80), brand_name: '',
    placement: '', duration_months: 0, audience: '', extras: '[]', currency: '', subtotal: 0, discount: 0, gst: 0, total: 0, founding_rate: 0,
    message, consent_at: now(), is_demo: config.demoMode ? 1 : 0, ...tracking(b),
  });
  res.json({ ok: true, ref: lead.ref });
  const t = emails.contactTeam({ lead }), v = emails.contactReceived({ lead });
  sendMail(config.notifyTo, t.subject, t.html);
  sendMail(email, v.subject, v.html);
  pushToCrm(lead);
}

module.exports = { catalog, createEnquiry, createContact };
