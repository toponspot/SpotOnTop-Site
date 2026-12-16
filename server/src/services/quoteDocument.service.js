/* Builds the quote email (HTML) and the quote summary PDF. Both mirror the quote the visitor saw on the site. */
const PDFDocument = require('pdfkit');
const path = require('path');
const { FONTS_DIR } = require('../config/paths');
const { escText: esc } = require('../utils/html');
const { formatMoney: fmt, formatMoneyPdf: fmtPdf, formatDateIN: dateStr } = require('../utils/format');

function rows(lead) {
  const extras = JSON.parse(lead.extras || '[]');
  const r = [['Placement', lead.placement || '-'], ['Duration', lead.duration_months ? lead.duration_months + ' months' : '-'], ['Audience', lead.audience || '-'], ['Add-ons', extras.join(', ') || 'None']];
  // Best case: the site sent the exact lines the visitor saw (placement, discount, add-ons, GST). Show those, so email = panel.
  let saved = []; try { saved = JSON.parse(lead.lines || '[]'); } catch (e) { saved = []; }
  if (saved.length) {
    const money = saved.map(l => [l.label, l.amount == null ? 'as applicable' : (l.amount < 0 ? '- ' : '') + fmt(lead.currency, Math.abs(l.amount))]);
    return { choices: r, money };
  }
  const m = [['Subtotal', fmt(lead.currency, lead.subtotal)]];
  if (lead.discount) m.push(['Discount', '- ' + fmt(lead.currency, lead.discount)]);
  m.push([lead.currency === 'INR' ? 'GST 18%' : 'Taxes', lead.currency === 'INR' ? fmt(lead.currency, lead.gst) : 'as applicable']);
  return { choices: r, money: m };
}

function quoteEmailHtml(lead, forTeam) {
  const { choices, money } = rows(lead);
  const td = 'padding:8px 12px;border-bottom:1px solid #E3E0D5;font-size:14px';
  const t = a => a.map(([k, v]) => `<tr><td style="${td};color:#6f6d64;width:38%">${esc(k)}</td><td style="${td};font-weight:600">${esc(v)}</td></tr>`).join('');
  return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#262624">
  <div style="background:#262624;padding:16px 20px;border-radius:10px 10px 0 0"><span style="color:#FFC72C;font-weight:800;font-size:18px">Spot On Top</span> <span style="color:#A8A69C;font-size:12px">· BE SEEN ON TOP</span></div>
  <div style="border:1px solid #E3E0D5;border-top:0;padding:20px;border-radius:0 0 10px 10px">
  <h2 style="margin:0 0 4px">${forTeam ? 'New quote request' : 'We received your quote request'} ${esc(lead.ref)}${lead.is_demo ? ' (demo)' : ''}</h2>
  <p style="margin:0 0 14px;color:#6f6d64;font-size:13px">${dateStr(lead.created_at)}${forTeam ? '' : ' · Our team will reply within 24 hours.'}</p>
  ${forTeam ? `<p style="font-size:14px"><b>${esc(lead.name)}</b><br>${esc(lead.email)} · ${esc(lead.phone)}<br>${esc(lead.company)}${lead.brand_name ? ' · Brand: ' + esc(lead.brand_name) : ''}</p>` : `<p style="font-size:14px">Hi ${esc(lead.name)}, here is the summary of what you chose.</p>`}
  <table style="width:100%;border-collapse:collapse;margin:8px 0">${t(choices)}</table>
  <table style="width:100%;border-collapse:collapse;margin:8px 0">${t(money)}
  <tr><td style="padding:10px 12px;font-weight:800;font-size:15px;background:#FFF6DC">Estimated total</td><td style="padding:10px 12px;font-weight:800;font-size:18px;background:#FFF6DC">${esc(fmt(lead.currency, lead.total))}</td></tr></table>
  ${lead.founding_rate ? '<p style="font-size:13px"><b>Founding rate</b> applied: locked for 12 months once confirmed.</p>' : ''}
  ${forTeam ? `<p style="font-size:13px;color:#6f6d64">Source: ${esc(lead.utm_source || 'direct')} / ${esc(lead.utm_campaign || '-')} · Page: ${esc(lead.page)}</p>` : ''}
  <p style="font-size:13px;color:#55544d">${forTeam ? 'PDF summary attached.' : 'The PDF summary is attached. This is a quote request only: nothing is reserved or charged until we confirm in writing and you pay.'}</p>
  <p style="font-size:12px;color:#6f6d64;margin-top:18px">Spot On Top · sales@spotontop.com<br>A product of Orator Hype Private Limited, Kanji Moraji Bldg, 9 Keshavji Naik Rd, Mumbai 400009</p></div></div>`;
}

function quotePdf(lead) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 }), bufs = [];
    doc.on('data', b => bufs.push(b)); doc.on('end', () => resolve(Buffer.concat(bufs))); doc.on('error', reject);
    const F = n => path.join(FONTS_DIR, `PJS-${n}.ttf`);
    doc.registerFont('r', F('400')); doc.registerFont('b', F('700')); doc.registerFont('x', F('800'));
    const { choices, money } = rows(lead); const W = doc.page.width - 96;
    doc.rect(0, 0, doc.page.width, 84).fill('#262624');
    doc.fillColor('#FFC72C').font('x').fontSize(22).text('Spot On Top', 48, 28);
    doc.fillColor('#A8A69C').font('r').fontSize(9).text('BE SEEN ON TOP', 48, 56);
    doc.fillColor('#F5F4EE').font('b').fontSize(10).text('QUOTE SUMMARY', 0, 30, { align: 'right', width: doc.page.width - 48 });
    doc.fillColor('#A8A69C').font('r').fontSize(9).text(`${lead.ref}  ·  ${dateStr(lead.created_at)}`, 0, 46, { align: 'right', width: doc.page.width - 48 });
    let y = 112; doc.fillColor('#262624').font('x').fontSize(16).text('Your quote request', 48, y); y += 30;
    doc.font('r').fontSize(10).fillColor('#55544d').text(`Prepared for ${lead.name}${lead.company ? ', ' + lead.company : ''}  ·  ${lead.email}`, 48, y); y += 28;
    const row = (k, v, bold) => { doc.font('r').fontSize(10).fillColor('#6f6d64').text(k, 48, y, { width: 150 }); doc.font(bold ? 'x' : 'b').fontSize(bold ? 13 : 10).fillColor('#262624').text(v, 210, y, { width: W - 162 }); y += (bold ? 24 : 20); doc.moveTo(48, y - 4).lineTo(48 + W, y - 4).strokeColor('#E3E0D5').lineWidth(.6).stroke(); };
    choices.forEach(([k, v]) => row(k, v)); y += 8;
    money.forEach(([k, v]) => row(k, String(v).replace('₹', 'INR ').replace('$', 'USD ')));
    doc.rect(48, y + 4, W, 34).fill('#FFF6DC'); doc.fillColor('#262624').font('x').fontSize(12).text('Estimated total', 60, y + 14);
    doc.fontSize(15).text(fmtPdf(lead.currency, lead.total), 210, y + 12, { width: W - 174 }); y += 56;
    if (lead.founding_rate) { doc.font('b').fontSize(10).text('Founding rate applied. ', 48, y, { continued: true }).font('r').text('Locked for 12 months once confirmed in writing.'); y += 22; }
    doc.font('x').fontSize(12).text('What happens next', 48, y); y += 20;
    ['Our team reviews your request and replies within 24 hours.', 'We confirm availability and the final price in writing.', 'You pay by bank transfer, UPI or a payment link. Your placement is booked after payment is received.', 'You send your banner and details. We review and go live.'].forEach((s, i) => { doc.font('b').fontSize(10).fillColor('#946300').text(String(i + 1), 48, y); doc.font('r').fillColor('#262624').text(s, 66, y, { width: W - 20 }); y += 20; });
    y += 10; doc.font('r').fontSize(8.5).fillColor('#6f6d64').text('This is a quote request, not an invoice or a booking. Nothing is reserved or charged until we confirm in writing and payment is received. Figures marked as sample data on the website are demonstration figures. ' + (lead.currency === 'INR' ? 'Prices include 18% GST as shown.' : 'Taxes as applicable.'), 48, y, { width: W });
    doc.page.margins.bottom = 0; doc.fontSize(8).text('Spot On Top  ·  sales@spotontop.com  ·  A product of Orator Hype Private Limited, Kanji Moraji Bldg, Mumbai 400009', 48, 790, { width: W, align: 'center' });
    doc.end();
  });
}

module.exports = { quoteEmailHtml, quotePdf };
