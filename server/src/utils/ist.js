/* India time helpers. Everything is stored in UTC; "today" on the site is the IST (Asia/Kolkata) calendar day. */
const IST_MS = 5.5 * 3600e3;

/** YYYY-MM-DD of the IST day that contains `t` (ms). */
const istDay = (t = Date.now()) => new Date(t + IST_MS).toISOString().slice(0, 10);
/** The IST day `n` days before `day`. */
const addDays = (day, n) => new Date(Date.parse(day + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

module.exports = { IST_MS, istDay, addDays };
