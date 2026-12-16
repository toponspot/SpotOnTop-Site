/* Emails for quote requests and the waitlist. Each function returns { subject, html }.
   The quote email body and PDF come from services/quoteDocument.service.js. */
const { esc } = require('../utils/html');
const { formatMoney } = require('../utils/format');
const { quoteEmailHtml } = require('../services/quoteDocument.service');

const quoteTeam = (lead) => ({
  subject: `New quote request ${lead.ref}: ${lead.placement || ''} ${formatMoney(lead.currency, lead.total)}`,
  html: quoteEmailHtml(lead, true),
});

const quoteCustomer = (lead) => ({
  subject: `Your Spot On Top quote request ${lead.ref}`,
  html: quoteEmailHtml(lead, false),
});

const waitlistTeam = (lead) => ({
  subject: `New waitlist signup ${lead.ref}: ${lead.name} (${lead.role})`,
  html: `<p>${esc(lead.name)} · ${esc(lead.email)} · ${esc(lead.role)} · ${esc(lead.company)}<br>Source: ${esc(lead.utm_source || 'direct')}</p>`,
});

const waitlistWelcome = (lead) => ({
  subject: 'You are on the Spot On Top waitlist',
  html: `<p>Hi ${esc(lead.name)},</p><p>Thanks for joining. We will send early product updates and marketplace previews. You can ask us to remove your details any time at sales@spotontop.com.</p><p>Spot On Top · A product of Orator Hype Private Limited</p>`,
});

module.exports = { quoteTeam, quoteCustomer, waitlistTeam, waitlistWelcome };
