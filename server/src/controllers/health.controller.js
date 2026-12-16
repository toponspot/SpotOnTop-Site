/* GET /healthz: for uptime checks and hosting platforms. */
const health = (req, res) => res.send('ok');

module.exports = { health };
