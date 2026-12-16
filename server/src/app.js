/* Builds the Express app (no network listening here, so tests and scripts can start it on any port). */
const express = require('express');
const config = require('./config');
const { PUBLIC_DIR } = require('./config/paths');
const cors = require('./middleware/cors');
const adminAuth = require('./middleware/adminAuth');
const noSniff = require('./middleware/noSniff');
const { UPLOADS_DIR } = require('./services/upload.service');
const routes = require('./routes');
const webhook = require('./controllers/webhook.controller');

const app = express();
app.disable('x-powered-by');
if (config.trustProxy) app.set('trust proxy', /^\d+$/.test(config.trustProxy) ? +config.trustProxy : config.trustProxy); // e.g. TRUST_PROXY=1 behind one reverse proxy

// Razorpay needs the raw body to check its signature, so this one route is mounted before the JSON parser.
app.post('/api/webhooks/razorpay', express.raw({ type: '*/*', limit: '1mb' }), webhook.razorpay);

app.use(express.json({ limit: '3mb' })); // banner images arrive as base64 (max 1.2 MB each)
app.use(cors); // before everything, so preflight requests are answered

app.use('/uploads', noSniff, express.static(UPLOADS_DIR, { maxAge: '7d', index: false })); // logos and banner images
app.use('/admin', adminAuth, express.static(PUBLIC_DIR)); // the server's own admin pages
app.use(routes);

module.exports = app;
