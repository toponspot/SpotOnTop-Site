/* Optional: posts every new lead to a CRM or Zapier/Make webhook (CRM_WEBHOOK_URL). */
const config = require('../config');

async function pushToCrm(lead) {
  const url = config.crmWebhookUrl; if (!url) return;
  try { await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) }); }
  catch (e) { console.error('[crm webhook error]', e.message); }
}

module.exports = { pushToCrm };
