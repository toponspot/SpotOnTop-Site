/* Emails added by the final build spec (section 15): Book-a-spot enquiry, Contact Us, approval with the payment lane,
   payment received with the brand ID and invoice number. Each function returns { subject, html }.
   The enquiry emails never show a price: the quote (with PDF) is sent later by the team. */
const config = require('../config');
const { esc } = require('../utils/html');
const { formatMoney } = require('../utils/format');
const { wrap, button } = require('./layout');
const { PLACEMENTS, AUDIENCES, COUNTRIES } = require('../config/constants');

const row = (k, v) => (v ? `<tr><td style="padding:4px 12px 4px 0;color:#6B7080;vertical-align:top">${esc(k)}</td><td>${esc(v)}</td></tr>` : '');
const table = (rows) => `<table style="border-collapse:collapse;font-size:14px">${rows.join('')}</table>`;
const placementName = (id) => (PLACEMENTS[id] ? PLACEMENTS[id][0] : id);

/** Shared enquiry summary (no price). `catalogs` = { main, second } display names. */
const enquiryRows = (lead, account, catalogs) => [
  row('Reference', lead.ref), row('Brand', account.brand_name), row('Company (legal)', account.company_name),
  row('Catalog', [catalogs.main, catalogs.second].filter(Boolean).join(' · ')), row('Country', COUNTRIES[lead.country] || lead.country),
  row('Where', placementName(lead.placement)), row('How long', `${lead.duration_months} month${lead.duration_months === 1 ? '' : 's'}`),
  row('Audience', AUDIENCES[lead.audience] || lead.audience), row('Banner', lead.banner_mode === 'custom' ? 'Design it for me' : 'Upload my own'),
];

function enquiryReceived({ lead, account, catalogs }) {
  return {
    subject: `Your Spot On Top request ${lead.ref}`,
    html: wrap(`Thank you, ${esc(lead.name)}. Request ${lead.ref} is with our team`, `${table(enquiryRows(lead, account, catalogs))}
<p style="font-size:14px"><b>What happens next</b></p><ol style="font-size:14px"><li>Our team checks your details and may call or email you.</li><li>We send your quote by email.</li><li>After approval and payment, your banner goes live on the agreed date with its own views and clicks.</li></ol>
<p style="font-size:13px;color:#6B7080">Nothing is reserved or charged until we confirm in writing.</p>`),
  };
}

function enquiryTeam({ lead, account, catalogs }) {
  const extra = [row('Contact', `${lead.name} · ${lead.email}${lead.phone ? ' · ' + lead.phone : ''}`), row('GST number', account.gstin || 'not given'),
    row('Website', account.website), row('Source / campaign', `${lead.utm_source || 'direct'} / ${lead.utm_campaign || '-'}`), row('Page', lead.page)];
  return {
    subject: `New enquiry ${lead.ref}: ${account.brand_name} · ${catalogs.main || ''}`,
    html: wrap(`New Book-a-spot enquiry ${lead.ref}`, `${table([...enquiryRows(lead, account, catalogs), ...extra])}${lead.banner_file ? '<p style="font-size:14px">A banner image was uploaded (see the admin panel).</p>' : ''}<p style="font-size:13px;color:#6B7080">Draft brand created (no brand ID yet). Check the GSTIN on the government GST portal before approval.</p>`),
  };
}

function contactReceived({ lead }) {
  return {
    subject: `We received your message ${lead.ref}`,
    html: wrap(`Thank you, ${esc(lead.name)}`, `<p style="font-size:14px">Your message (${esc(lead.ref)}) is with our team. A real person will reply.</p><p style="font-size:13px;color:#6B7080;white-space:pre-wrap">${esc(lead.message)}</p>`),
  };
}

function contactTeam({ lead }) {
  return {
    subject: `New Contact Us message ${lead.ref}: ${lead.name}`,
    html: wrap(`Contact Us message ${lead.ref}`, `${table([row('Name', lead.name), row('Email', lead.email), row('Phone', lead.phone), row('Role', lead.role), row('Source', lead.utm_source || 'direct')])}<p style="font-size:14px;white-space:pre-wrap">${esc(lead.message)}</p>`),
  };
}

/** To the advertiser when the banner is approved: amount and the payment lane (UPI below the threshold, Razorpay link above). */
function approvedHowToPay({ banner, payment, threshold }) {
  const cur = payment.currency || 'INR';
  const amountLine = `<p style="font-size:14px">Amount: <b>${formatMoney(cur, payment.amount)}</b>${cur === 'INR' ? ` (incl. GST ${formatMoney(cur, payment.gst_amount)})` : ' + taxes as applicable'}. Payment reference: <b>${esc(payment.ref)}</b>.</p>`;
  const how = payment.lane === 'razorpay'
    ? `<p style="font-size:14px">Because the amount is ${formatMoney('INR', threshold)} or more, a person from our team will contact you and send a secure Razorpay payment link.</p>`
    : `<p style="font-size:14px">${esc(config.paymentInstructions)}</p><p style="font-size:14px">Please put <b>${esc(payment.ref)}</b> in the UPI note and reply with the transaction reference (UTR) after paying.</p>`;
  return {
    subject: `Banner ${banner.ref} approved: how to pay`,
    html: wrap(`${esc(banner.brand_name)}: your banner is approved`, `${amountLine}${how}<p style="font-size:14px">Your banner goes live on the agreed date after we receive payment. Card details are handled only by the payment gateway; we never store them.</p>`),
  };
}

/** Enquiry-only mode (BOOKING_MODE=enquiry): approved, and our team contacts the advertiser with the next steps. No payment details. */
function approvedEnquiryOnly({ banner }) {
  return {
    subject: `Banner ${banner.ref} approved: next steps`,
    html: wrap(`${esc(banner.brand_name)}: your banner is approved`, `<p style="font-size:14px">Good news: your banner ${esc(banner.ref)} has been approved. A person from our team will contact you within 24 hours on working days to confirm the dates, the amount and how to pay, and to send a GST invoice.</p><p style="font-size:14px">Your banner goes live on the agreed date after payment is received. You do not need to do anything until we contact you.</p>`),
  };
}

/** To a free Founding Partner when the banner is approved: no payment, brand ID already given. */
function approvedFoundingPartner({ banner }) {
  return {
    subject: `Banner ${banner.ref} approved: Founding Partner`,
    html: wrap(`${esc(banner.brand_name)}: your banner is approved`, `<p style="font-size:14px">You are a Founding Partner, so there is nothing to pay. Your banner goes live on the agreed date with the label "Founding Partner" and its own views and clicks.</p>`),
  };
}

/** To the advertiser after payment: brand ID, invoice number, what is locked, the private edit link. */
function paymentReceived({ banner, payment, account }) {
  const SITE = config.siteUrl;
  return {
    subject: `Payment received for ${banner.ref} · brand ID ${account ? account.brand_code : ''}`,
    html: wrap('Payment received', `${table([row('Brand ID', account && account.brand_code), row('Payment', `${payment.ref} · ${formatMoney(payment.currency, payment.amount_received ?? payment.amount)}`),
      row('Invoice number', payment.invoice_no), row('Banner', banner.ref), row('Start date', banner.start_date || 'the agreed start date')])}
<p style="font-size:14px">Your GST invoice follows by email. Your banner goes live on the agreed date and we will email you when it is live.</p>
<p style="font-size:14px">Your brand name and company name are now locked. To change them, write to sales@spotontop.com with proof (registration or trademark).</p>
<p style="font-size:14px">You can still change your pitch, contact email and banner image with your private link (changes are re-checked within 24 hours):</p><p>${button(`${SITE}/banner-submit?t=${esc(banner.edit_token)}`, 'Edit your banner')}</p><p style="font-size:12px;color:#6B7080;word-break:break-all">${SITE}/banner-submit?t=${esc(banner.edit_token)}</p>`),
  };
}

module.exports = { approvedEnquiryOnly, enquiryReceived, enquiryTeam, contactReceived, contactTeam, approvedHowToPay, approvedFoundingPartner, paymentReceived };
