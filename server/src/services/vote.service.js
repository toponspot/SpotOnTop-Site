/* Weekly vote rules: the voting week, the ranking and email hashing. */
const crypto = require('crypto');
const config = require('../config');
const Brand = require('../models/brand.model');
const Vote = require('../models/vote.model');

/** Salted SHA-256, so stored emails and codes cannot be read back. */
const hash = (s) => crypto.createHash('sha256').update(config.voteSalt + s).digest('hex');

/** Voting week = week starting Monday 00:00 India time (UTC+5:30). offsetWeeks -1 = last week. */
function cycleInfo(offsetWeeks = 0) {
  const ist = new Date(Date.now() + 5.5 * 3600e3 + offsetWeeks * 7 * 864e5), day = (ist.getUTCDay() + 6) % 7;
  const start = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() - day));
  const key = start.toISOString().slice(0, 10);
  return { cycle: key, closes_at: new Date(start.getTime() + 7 * 864e5 - 5.5 * 3600e3).toISOString() };
}

/** Active brands ranked by votes in that week, then by name. */
function ranked(cycle) {
  const rows = Brand.listActiveWithVotes(cycle);
  rows.sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

/** Winner of the last finished week, stored the first time it is asked for; null if nobody voted. */
function lastWeekWinner() {
  const prev = cycleInfo(-1).cycle; let w = Vote.findWinner(prev);
  if (!w) { const top = ranked(prev)[0]; if (top && top.votes > 0) { Vote.saveWinner(prev, top.id, top.votes); w = { cycle: prev, brand_id: top.id, votes: top.votes }; } }
  return w || null;
}

module.exports = { hash, cycleInfo, ranked, lastWeekWinner };
