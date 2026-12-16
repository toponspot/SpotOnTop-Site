/* POST /api/webhooks/razorpay (P1). The raw body is needed to check the X-Razorpay-Signature header, so this route is
   mounted before express.json in app.js. Without RAZORPAY_WEBHOOK_SECRET every call is refused. */
const { validRazorpaySignature, handleRazorpayEvent } = require('../services/payment.service');

function razorpay(req, res) {
  const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
  if (!validRazorpaySignature(raw, req.headers['x-razorpay-signature'])) return res.status(401).json({ ok: false });
  let evt; try { evt = JSON.parse(raw.toString('utf8')); } catch (e) { return res.status(400).json({ ok: false }); }
  let result = 'ignored';
  if (['payment_link.paid', 'payment.captured'].includes(evt.event)) {
    try { result = handleRazorpayEvent(evt); } catch (e) { console.error('[razorpay webhook]', e.message); result = 'error'; }
  }
  res.json({ ok: true, result });
}

module.exports = { razorpay };
