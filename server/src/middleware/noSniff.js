/* Uploaded files are served as what their extension says, never guessed by the browser. */
function noSniff(req, res, next) {
  res.set('X-Content-Type-Options', 'nosniff');
  next();
}

module.exports = noSniff;
