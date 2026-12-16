/* Absolute paths inside the backend folder, so no file depends on where it sits. */
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..'); // backend/

module.exports = {
  ROOT,
  ENV_FILE: path.join(ROOT, '.env'),
  PUBLIC_DIR: path.join(ROOT, 'public'), // the server's own admin pages, served at /admin
  FONTS_DIR: path.join(ROOT, 'assets', 'fonts'), // Plus Jakarta Sans for the quote PDF
};
