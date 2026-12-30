/* Email with the 6-digit voting code. Returns { subject, html }. */
const { frame } = require('./layout');

const voteCode = (code) => ({
  subject: 'Your Spot On Top voting code',
  html: frame(`<p>Your voting code is <b style="font-size:20px;letter-spacing:3px">${code}</b>. It is valid for 10 minutes.</p><p>One vote per person per week. If you did not ask for this, ignore this email.</p>`),
});

module.exports = { voteCode };
