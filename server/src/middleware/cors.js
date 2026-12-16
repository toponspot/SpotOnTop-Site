/* CORS: only website addresses listed in ALLOWED_ORIGINS may call the API from a browser.
   Authorization + PATCH are allowed because the website's /admin screens call the admin API. */
const config = require('../config');

function cors(req, res, next) {
  const o = req.headers.origin;
  const origins = config.allowedOrigins;
  if (o && (origins.includes(o) || origins.includes('*'))) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Client'); res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
}

module.exports = cors;
