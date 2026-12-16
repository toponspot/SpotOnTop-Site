import { amountIn } from './currency';
import { findSlot } from './slots';

/** Rounds to whole currency units; the toFixed guards against 0.1 + 0.2 style float noise. */
const roundMoney = (value) => Math.round(Number(value.toFixed(6)));

/**
 * Pure pricing function shared by the quote builder, the quote modal and the
 * "How it works" demo. All amounts are in `currency` (INR or USD, read from pricing.json).
 *
 *   price × months, minus the duration discount, × reach multiplier  (monthly banners, traffic report)
 *   one-time items (newsletter, founder story) are added once, with no duration discount
 *   then GST on INR quotes only. USD quotes show "Taxes as applicable".
 *
 * Rounding happens once per line, at the end, never on a half-finished figure.
 * Returns null until the catalog (slots and options) has loaded.
 */
export function calculateQuote({ slotId, months, audienceId, extras = [] }, catalog, currency = 'INR') {
  if (!catalog?.slots?.length || !catalog.durations?.length || !catalog.audiences?.length) return null;
  const slot = findSlot(catalog.slots, slotId) ?? catalog.slots[0];
  const duration = catalog.durations.find((item) => item.months === months) ?? catalog.durations[0];
  const audience = catalog.audiences.find((item) => item.id === audienceId) ?? catalog.audiences[0];
  const gstRate = catalog.gstRates?.[currency] ?? null;

  const slotRate = amountIn(slot.rate, currency) ?? 0;
  const slotGross = roundMoney(slotRate * duration.months * audience.multiplier); // before the duration discount
  const slotTotal = roundMoney(slotRate * duration.months * (1 - duration.discount) * audience.multiplier);

  const extraLines = (catalog.extras ?? [])
    .filter((extra) => extras.includes(extra.id))
    .map((extra) => {
      const unitPrice = amountIn(extra.price, currency) ?? 0;
      const monthsFactor = extra.recurring ? duration.months : 1;
      const discount = extra.durationDiscount ? duration.discount : 0;
      const gross = roundMoney(unitPrice * monthsFactor);
      const price = roundMoney(unitPrice * monthsFactor * (1 - discount));
      return { ...extra, price, gross, discount: gross - price };
    });
  const extrasTotal = extraLines.reduce((sum, extra) => sum + extra.price, 0);
  const subtotal = slotTotal + extrasTotal;
  const gst = gstRate ? roundMoney(subtotal * gstRate) : 0;

  return {
    slot,
    duration,
    audience,
    currency,
    slotRate,
    slotGross,
    slotTotal,
    extraLines,
    extrasTotal,
    subtotal,
    grossSubtotal: slotGross + extraLines.reduce((sum, extra) => sum + extra.gross, 0),
    discountTotal: slotGross - slotTotal + extraLines.reduce((sum, extra) => sum + extra.discount, 0),
    gst,
    gstRate,
    taxesAsApplicable: !gstRate,
    total: subtotal + gst,
  };
}

export function gstLabel(gstRate) {
  return `GST (${Math.round((gstRate ?? 0) * 100)}%)`;
}

export const TAXES_AS_APPLICABLE = 'Taxes as applicable';

/** Founding offer: the rate is held for `lockMonths` from the start date. */
export const FOUNDING_LOCK_TEXT = (months = 12) => `Founding rate locked for ${months} months from your start date.`;

/** Adds whole months without overflowing into the next month (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(date, months) {
  const result = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(date.getDate(), lastDay));
  return result;
}

/** YYYY-MM-DD in the visitor's own time zone. */
export function toDateString(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * The quote as lines, in the order the visitor sees them: placement, add-ons, discount, GST.
 * ONE list feeds the estimate panel, the confirmation window AND the email/PDF sent by the backend,
 * so all three always match. amount: null = "as applicable"; negative = a discount.
 */
export function quoteLines(breakdown) {
  const { slot, duration, audience, extraLines, discountTotal } = breakdown;
  const placement = [slot.shortName, duration.label, audience.multiplier !== 1 ? audience.label : null].filter(Boolean).join(' · ');
  const lines = [{ key: 'slot', label: placement, amount: breakdown.slotGross }];
  extraLines.forEach((extra) => lines.push({ key: extra.id, label: extra.label, amount: extra.gross }));
  if (discountTotal > 0) {
    lines.push({ key: 'discount', label: `Duration discount (${Math.round(duration.discount * 100)}%)`, amount: -discountTotal });
  }
  lines.push(
    breakdown.taxesAsApplicable
      ? { key: 'tax', label: TAXES_AS_APPLICABLE, amount: null }
      : { key: 'gst', label: gstLabel(breakdown.gstRate), amount: breakdown.gst },
  );
  return lines;
}

/** The body sent to POST /api/quote (see server/src). `contact` = { name, email, phone, company, consent, website }. */
export function buildQuoteBody({ contact, breakdown, brandName, founding, tracking }) {
  return {
    ...contact,
    ...tracking,
    quote: {
      placement: breakdown.slot.name,
      duration_months: breakdown.duration.months,
      audience: breakdown.audience.label,
      extras: breakdown.extraLines.map((extra) => extra.label),
      currency: breakdown.currency,
      subtotal: breakdown.grossSubtotal,
      discount: breakdown.discountTotal,
      gst: breakdown.gst,
      total: breakdown.total,
      founding_rate: Boolean(founding),
      brand_name: brandName,
      lines: quoteLines(breakdown).map(({ label, amount }) => ({ label, amount })),
    },
  };
}
