/* Every setting the server reads from the environment, in one place (see .env.example).
   Getters read process.env on each use, exactly like the original code, so tests and scripts that set
   variables before starting the app see their own values. */
require('./loadEnv');
const path = require('path');
const { DEFAULT_SLOTS } = require('./constants');

const env = process.env;

module.exports = {
  get port() { return +env.PORT || 3000; },
  get allowedOrigins() { return (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean); },
  get trustProxy() { return env.TRUST_PROXY; },
  get demoMode() { return String(env.DEMO_MODE || 'true') === 'true'; },

  // storage
  get dbFile() { return env.DB_FILE || './data/spotontop.db'; },
  get uploadsDir() { return path.join(path.dirname(env.DB_FILE || './data/spotontop.db'), 'uploads'); },

  // admin login
  get adminUser() { return env.ADMIN_USER || 'admin'; },
  get adminPass() { return env.ADMIN_PASS; },

  // spam protection: max form submissions per IP per 10 minutes
  get rateMax() { return +env.RATE_MAX || 8; },

  // email
  get notifyTo() { return env.NOTIFY_TO; },
  get mailFrom() { return env.MAIL_FROM || env.NOTIFY_TO; },
  get mailDisabled() { return !!env.MAIL_DISABLED; },
  get smtp() {
    return { host: env.SMTP_HOST, port: +env.SMTP_PORT || 587, secure: +env.SMTP_PORT === 465, user: env.SMTP_USER, pass: env.SMTP_PASS };
  },

  // integrations and texts used in emails
  get crmWebhookUrl() { return env.CRM_WEBHOOK_URL; },
  get siteUrl() { return (env.SITE_URL || 'https://spotontop.com').replace(/\/$/, ''); },
  /** enquiry = launch mode: no UPI / Razorpay details are sent, the team replies by hand. payments = full payment lanes. */
  get bookingMode() { return env.BOOKING_MODE === 'payments' ? 'payments' : 'enquiry'; },
  get paymentInstructions() {
    return env.PAYMENT_INSTRUCTIONS || 'Our team will send the bank transfer / UPI details and a GST invoice. [Set PAYMENT_INSTRUCTIONS in .env]';
  },

  // weekly vote
  get voteSalt() { return env.VOTE_SALT || 'change-me'; },

  // Total banner spaces per placement. Edit SLOTS in .env as JSON, e.g. {"home-top":1,"home-middle":2,"article-inline":4,"newsletter":4,"founder-story":2,"report":4}.
  // These defaults are placeholders: confirm the real numbers.
  get slots() {
    try { return Object.assign({ ...DEFAULT_SLOTS }, JSON.parse(env.SLOTS || '{}')); } catch (e) { return {}; }
  },
};
