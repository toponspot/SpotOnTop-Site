/* Votes, voting codes and weekly winners (tables: votes, vote_otps, winners).
   Emails and codes are only ever stored as salted hashes. */
const db = require('../database/connection');

// ---- votes ----
/** Throws if this email hash already voted in this cycle (UNIQUE(cycle, email_hash)). */
function addVote(cycle, brandId, emailHash, createdAt) {
  db.prepare('INSERT INTO votes (cycle,brand_id,email_hash,created_at) VALUES (?,?,?,?)').run(cycle, brandId, emailHash, createdAt);
}

// ---- one-time voting codes ----
function saveOtp(emailHash, codeHash, expiresAt) {
  db.prepare('INSERT OR REPLACE INTO vote_otps VALUES (?,?,?,0)').run(emailHash, codeHash, expiresAt);
}
const findOtp = (emailHash) => db.prepare('SELECT * FROM vote_otps WHERE email_hash=?').get(emailHash);
const addOtpTry = (emailHash) => db.prepare('UPDATE vote_otps SET tries=tries+1 WHERE email_hash=?').run(emailHash);
const deleteOtp = (emailHash) => db.prepare('DELETE FROM vote_otps WHERE email_hash=?').run(emailHash);

// ---- weekly winners ----
const findWinner = (cycle) => db.prepare('SELECT * FROM winners WHERE cycle=?').get(cycle);
const saveWinner = (cycle, brandId, votes) => db.prepare('INSERT OR IGNORE INTO winners VALUES (?,?,?)').run(cycle, brandId, votes);

module.exports = { addVote, saveOtp, findOtp, addOtpTry, deleteOtp, findWinner, saveWinner };
