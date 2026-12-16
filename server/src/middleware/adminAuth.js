/* HTTP Basic login for /admin and /api/admin/* (ADMIN_USER / ADMIN_PASS). No password set = nobody gets in. */
const config = require('../config');

function adminAuth(req, res, next) {
  const h = req.headers.authorization || '';
  const [u, p] = Buffer.from(h.replace(/^Basic /, ''), 'base64').toString().split(':');
  if (config.adminPass && u === config.adminUser && p === config.adminPass) { req.adminUser = u; return next(); } // the name goes into the audit log
  if (!req.headers['x-admin-client']) res.set('WWW-Authenticate', 'Basic realm="Spot On Top admin"'); // no browser popup when the website's own login form is used
  res.status(401).send('Login required');
}

module.exports = adminAuth;
