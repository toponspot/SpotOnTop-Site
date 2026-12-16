import { Pricing } from '../components/sections/Pricing';
import { QuoteBuilder } from '../components/sections/QuoteBuilder';
import { FinalCta } from '../components/sections/home/FinalCta';
import { Block, Card, PageHero, TextLines, usePageMeta } from '../components/page/PageParts';
import { Fill } from '../components/ui/Fill';
import { Badge } from '../components/ui/Badge';
import { PAYMENT_THRESHOLD_INR } from '../content/pageContent';
import { fillText } from '../content/fill';
import { ONLINE_PAYMENTS_ON } from '../config/features';

const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const List = ({ lines, className = '' }) => <ul className={`max-w-3xl list-disc space-y-2 pl-5 text-fg-muted marker:text-accent ${className}`}>{lines.map((l) => <li key={l}>{l}</li>)}</ul>;

/**
 * /commercial-terms: built exactly from the spec wireframe (page 23, blocks 1–10). The ONLY page with prices and payment.
 * Blocks 4 and 5 are the existing price cards and quote builder, unchanged (same prices, same quote maths, same request flow).
 */
export function CommercialTermsPage() {
  usePageMeta('Commercial Terms', 'Prices, how booking and payment work, refunds and banner rules at Spot On Top.');
  const steps = fillText('F052') || [];
  return (
    <>
      {/* 1 · Hero */}
      <PageHero kicker="Commercial Terms" titleFill="F048" introFill="F048_INTRO" introSlot="One line" />

      {/* 2 · What you get: Benefit 1–3 */}
      <Block kicker="What you get" tone="a">
        <div className="grid gap-4 md:grid-cols-3">
          {['F049', 'F050', 'F051'].map((id, i) => (
            <Card key={id}>
              <p className="text-xl font-extrabold text-fg">Benefit {i + 1}</p>
              {fillText(id) ? <p className="mt-3 text-sm leading-relaxed text-fg-muted">{fillText(id)}</p> : <TextLines count={2} className="mt-4" label={`Benefit ${i + 1}: to be supplied (${id})`} />}
            </Card>
          ))}
        </div>
      </Block>

      {/* 3 · How booking works: 01 Enquiry · 02 Approval · 03 Payment · 04 Go live */}
      <Block id="how-booking" kicker="How booking works" tone="b">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-lg border border-line bg-ink-800 p-5">
              <p className="text-lg font-extrabold text-accent tabular">{String(i + 1).padStart(2, '0')}</p>
              <p className="text-lg font-extrabold text-fg">{s.title}</p>
            </li>
          ))}
        </ol>
      </Block>

      {/* 4 · Prices (₹ / $): existing cards, unchanged values (src/config/pricing.json) + GST line */}
      <Pricing heading="Prices (₹ / $)" />
      <Block tone="b" className="!border-t-0 !pb-10 !pt-0">
        <Fill id="F054" className="text-xs text-fg-subtle" />
      </Block>

      {/* 5 · Quote builder: existing, unchanged */}
      <QuoteBuilder heading="Quote builder" />

      {/* 6 · How to pay. Enquiry-only launch (config/features.js → ONLINE_PAYMENTS_ON = false): the UPI / Razorpay lanes stay hidden
           until the company bank account, UPI ID + QR and Razorpay account are ready. */}
      {ONLINE_PAYMENTS_ON ? (
        <Block id="how-to-pay" kicker="How to pay" tone="a">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <p className="text-xl font-extrabold text-fg">Lane A · UPI</p>
              <p className="mt-3 text-sm leading-relaxed text-fg-muted">For amounts below {inr(PAYMENT_THRESHOLD_INR)} (incl. GST). Pay to the company UPI ID and put your booking reference (SOT-P-…) in the UPI note. Our team then marks it paid.</p>
              <p className="mt-4 text-xs text-fg-subtle">{fillText('F056') || <>UPI ID / QR <span className="text-accent">[FILL]</span></>}</p>
            </Card>
            <Card>
              <p className="text-xl font-extrabold text-fg">Lane B · Razorpay link</p>
              <p className="mt-3 text-sm leading-relaxed text-fg-muted">For {inr(PAYMENT_THRESHOLD_INR)} or more. A person from our team talks to you first and then sends a secure Razorpay payment link (cards, net banking, UPI).</p>
              <p className="mt-4 text-xs text-fg-subtle">Sent by our team after approval</p>
            </Card>
          </div>
        </Block>
      ) : (
        <Block id="how-to-pay" kicker="How to pay" tone="a">
          <Card>
            <p className="text-xl font-extrabold text-fg">Our team sends the payment details</p>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">Send your enquiry with Book a spot. After your banner is approved, a person from our team contacts you with the amount, how to pay and a GST invoice. Nothing is charged on this website.</p>
          </Card>
        </Block>
      )}

      {/* 7 · After payment: brand ID · GST invoice · go live (4 plain-language lines) */}
      <Block id="after-payment" kicker="After payment" tone="b">
        <Fill id="F059" render={(lines) => <List lines={lines} />} />
      </Block>

      {/* 8 · Refund and cancellation: draft supplied · lawyer to approve */}
      <Block id="refunds" kicker="Refund and cancellation" tone="a">
        <Badge tone="pending" size="sm" className="normal-case tracking-normal">Draft · lawyer to approve</Badge>
        <Fill id="F060" render={(lines) => <List lines={lines} className="mt-4" />} />
      </Block>

      {/* 9 · Banner content rules */}
      <Block id="banner-rules" kicker="Banner content rules" tone="b">
        <Fill id="F061" render={(lines) => <List lines={lines} />} />
      </Block>

      {/* 10 · Closing: talk to a person */}
      <FinalCta id="talk" title="Talk to a person before you decide" note={fillText('F062') || undefined} secondary={null} />
    </>
  );
}
