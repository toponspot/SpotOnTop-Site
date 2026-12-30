/* Shared frame for every email: white header with the logo, white card, company footer. Red buttons with white text. */
const config = require('../config');

/** Logo on a white background, so it also reads in mail apps that turn emails dark. A PNG on the website (mail apps do not show SVG). */
const header = (height = 34) => `<div style="background:#ffffff;padding:16px 20px;border:1px solid #E1E3EA;border-bottom:3px solid #D9231E;border-radius:12px 12px 0 0"><img src="${config.siteUrl}/brand/logo-email.png" alt="Spot On Top" width="${Math.round(height * 4.4)}" height="${height}" style="display:block;border:0;color:#14151A;font-weight:800;font-size:18px"></div>`;

const foot = '<p style="font-size:12px;color:#6B7080;margin-top:18px">Spot On Top · Be seen on top · sales@spotontop.com<br>A product of Orator Hype Private Limited, Kanji Moraji Bldg, 9 Keshavji Naik Rd, Mumbai 400009</p>';

/** Red button. `href` must already be safe to print in an attribute. */
const button = (href, label) => `<a href="${href}" style="display:inline-block;background:#D9231E;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;padding:12px 20px;border-radius:12px">${label}</a>`;

/** Frame without a heading, for emails that write their own. */
const frame = (body) => `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#14151A;background:#ffffff">${header()}<div style="border:1px solid #E1E3EA;border-top:0;padding:20px;border-radius:0 0 12px 12px">${body}${foot}</div></div>`;

const wrap = (h, body) => frame(`<h2 style="margin:0 0 10px">${h}</h2>${body}`);

module.exports = { wrap, frame, button };
