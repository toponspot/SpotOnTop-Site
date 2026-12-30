/* Every email of the banner flow. Each function returns { subject, html }. */
const config = require('../config');
const { esc } = require('../utils/html');
const { wrap, button } = require('./layout');

/** The short table used in both "banner received" emails. */
const summary = ({ brand, placementName, months, pitch, amount }) => `<table style="border-collapse:collapse;font-size:14px"><tr><td style="padding:4px 12px 4px 0;color:#6B7080">Brand</td><td><b>${esc(brand)}</b></td></tr><tr><td style="padding:4px 12px 4px 0;color:#6B7080">Placement</td><td>${esc(placementName)} · ${months} month(s)</td></tr><tr><td style="padding:4px 12px 4px 0;color:#6B7080">Pitch</td><td>${esc(pitch)}</td></tr><tr><td style="padding:4px 12px 4px 0;color:#6B7080">Estimated price</td><td><b>₹${amount.toLocaleString('en-IN')}</b> (before GST; final amount confirmed by our team)</td></tr></table>`;

/** To the brand: receipt and private edit link (route /banner-submit?t=TOKEN on the website). */
function bannerReceived({ ref, name, token, sum }) {
  const SITE = config.siteUrl;
  return {
    subject: `We received your banner ${ref}`,
    html: wrap(`Thank you, ${esc(name)}. Banner ${ref} received`, `${sum}<p><b>What happens next</b></p><ol style="font-size:14px"><li>Our team reviews your banner within 24 hours.</li><li>If approved, you get payment instructions by email (bank transfer or UPI; we issue a GST invoice).</li><li>After payment is received, your banner goes live on the start date.</li></ol><p style="font-size:14px">You can change your pitch or contact email any time with your private link (changes are reviewed before they go live):</p><p>${button(`${SITE}/banner-submit?t=${token}`, 'Edit your banner')}</p><p style="font-size:12px;color:#6B7080;word-break:break-all">${SITE}/banner-submit?t=${token}</p><p style="font-size:13px;color:#6B7080">Brand name and company name are locked after verification. Nothing is charged until you pay us directly.</p>`),
  };
}

/** To the team: new submission with a link to the admin. */
function bannerSubmittedTeam({ ref, brand, name, email, phone, company, sum }) {
  const SITE = config.siteUrl;
  return {
    subject: `New banner submission ${ref}: ${brand}`,
    html: wrap(`New banner ${ref}`, `${sum}<p style="font-size:14px">${esc(name)} · ${esc(email)} · ${esc(phone || '')} · ${esc(company)}</p><p>${button(`${SITE.replace('spotontop.com', 'api.spotontop.com')}/admin/banners.html`, 'Open admin → Banners')}</p>`),
  };
}

/** To the team: a brand changed its banner with the private link. */
function bannerEditWaiting({ banner, changed }) {
  return {
    subject: `Banner edit waiting: ${banner.ref} ${banner.brand_name}`,
    html: wrap('Banner edit waiting for review', `<p>${esc(banner.brand_name)} (${esc(banner.ref)}) changed: ${changed.join(', ')}.</p>`),
  };
}

/** To the brand: approved, with the amount and payment instructions. */
function bannerApproved({ banner, amount }) {
  const brand = esc(banner.brand_name);
  return {
    subject: `Banner ${banner.ref} approved: payment details`,
    html: wrap(`${brand}: your banner is approved`, `<p style="font-size:14px">Amount: <b>₹${amount.toLocaleString('en-IN')}</b> + GST as applicable.</p><p style="font-size:14px">${esc(config.paymentInstructions)}</p><p style="font-size:14px">Please reply with the transaction reference after paying. Your banner goes live after we receive payment.</p>`),
  };
}

/** To the brand: payment marked as received. */
function bannerPaid({ banner, startDate }) {
  const brand = esc(banner.brand_name);
  return {
    subject: `Payment received for ${banner.ref}`,
    html: wrap('Payment received', `<p style="font-size:14px">Thank you. Your banner for <b>${brand}</b> will go live on ${esc(startDate || 'the agreed start date')}. We will email you when it is live.</p>`),
  };
}

/** To the brand: the banner is live. */
function bannerLive({ banner }) {
  const brand = esc(banner.brand_name);
  return {
    subject: `Your banner is live: ${banner.ref}`,
    html: wrap(`${brand} is live on Spot On Top`, `<p style="font-size:14px">Your banner is now live. You can update your pitch or email any time with your private link (changes are reviewed first).</p>`),
  };
}

/** To the brand: rejected, or changes requested (with the private edit link). */
function bannerRejectedOrChanges({ banner, status, notes }) {
  const SITE = config.siteUrl;
  return {
    subject: `Update on your banner ${banner.ref}`,
    html: wrap(status === 'Rejected' ? 'We could not approve this banner' : 'Changes needed', `<p style="font-size:14px">${esc(notes || 'Please contact sales@spotontop.com for details.')}</p>${status === 'Changes requested' ? `<p style="font-size:14px">Update it with your private link:</p><p>${button(`${SITE}/banner-submit?t=${esc(banner.edit_token)}`, 'Edit your banner')}</p><p style="font-size:12px;color:#6B7080;word-break:break-all">${SITE}/banner-submit?t=${esc(banner.edit_token)}</p>` : ''}`),
  };
}

module.exports = { summary, bannerReceived, bannerSubmittedTeam, bannerEditWaiting, bannerApproved, bannerPaid, bannerLive, bannerRejectedOrChanges };
