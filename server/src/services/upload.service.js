/* Logo and banner image uploads: checked, saved under a random name in the uploads folder, served at /uploads. */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const config = require('../config');

const UPLOADS_DIR = config.uploadsDir; // next to the database file
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

/** Saves a PNG / JPG / WebP data URL (max 1.2 MB) and returns its file name, or '' when empty. Throws a readable message if invalid. */
function saveImage(dataUrl) {
  if (!dataUrl) return '';
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl)); if (!m) throw new Error('Images must be PNG, JPG or WebP.');
  const buf = Buffer.from(m[2], 'base64'); if (buf.length > 1.2 * 1024 * 1024) throw new Error('Image is larger than 1.2 MB.');
  const ok = (m[1] === 'png' && buf.slice(0, 4).toString('hex') === '89504e47') || (m[1] === 'jpeg' && buf.slice(0, 2).toString('hex') === 'ffd8') || (m[1] === 'webp' && buf.slice(8, 12).toString() === 'WEBP');
  if (!ok) throw new Error('This file is not a real image.');
  const f = crypto.randomBytes(12).toString('hex') + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]); fs.writeFileSync(path.join(UPLOADS_DIR, f), buf); return f;
}

/** Public address of a stored file, or '' */
const fileUrl = (f) => (f ? '/uploads/' + f : '');

module.exports = { UPLOADS_DIR, saveImage, fileUrl };
