/* Shared frame for the banner emails: dark header with the logo text, white card, company footer. */
const foot = '<p style="font-size:12px;color:#6f6d64;margin-top:18px">Spot On Top · sales@spotontop.com<br>A product of Orator Hype Private Limited, Kanji Moraji Bldg, 9 Keshavji Naik Rd, Mumbai 400009</p>';

const wrap = (h, body) => `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#262624"><div style="background:#262624;padding:14px 18px;border-radius:10px 10px 0 0"><span style="color:#FFC72C;font-weight:800;font-size:18px">Spot On Top</span></div><div style="border:1px solid #E3E0D5;border-top:0;padding:20px;border-radius:0 0 10px 10px"><h2 style="margin:0 0 10px">${h}</h2>${body}${foot}</div></div>`;

module.exports = { wrap };
