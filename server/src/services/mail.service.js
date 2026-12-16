/* Sends email over SMTP. Without SMTP_HOST (or with MAIL_DISABLED) emails are only logged, so the server still works. */
const nodemailer = require('nodemailer');
const config = require('../config');

const smtp = config.smtp;
const mailer = smtp.host && !config.mailDisabled ? nodemailer.createTransport({
  host: smtp.host, port: smtp.port, secure: smtp.secure,
  auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
}) : null;

/** Never throws: a failed email is logged and the request that triggered it still succeeds. */
async function sendMail(to, subject, html, attachments) {
  if (!mailer) { console.log('[mail:not-sent, no SMTP]', to, '|', subject); return; }
  try { await mailer.sendMail({ from: config.mailFrom, to, subject, html, attachments }); }
  catch (e) { console.error('[mail error]', e.message); }
}

module.exports = { sendMail };
