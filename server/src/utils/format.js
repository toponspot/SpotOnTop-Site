/* Money and date formatting for emails and the quote PDF. */

/** ₹1,23,456 or $1,234 */
const formatMoney = (cur, n) => (cur === 'USD' ? '$' : '₹') + Number(n || 0).toLocaleString(cur === 'USD' ? 'en-US' : 'en-IN');

/** INR 1,23,456 or USD 1,234 (the PDF font has no rupee glyph) */
const formatMoneyPdf = (cur, n) => (cur === 'USD' ? 'USD ' : 'INR ') + Number(n || 0).toLocaleString(cur === 'USD' ? 'en-US' : 'en-IN');

/** 01 Dec 2026 in India time */
const formatDateIN = (d) => new Date(d || Date.now()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

module.exports = { formatMoney, formatMoneyPdf, formatDateIN };
