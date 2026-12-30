import { useState } from 'react';
import { CheckCircle2, Loader2, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Block, FaqList, PageHero, TextLines, usePageMeta } from '../components/page/PageParts';
import { FinalCta } from '../components/sections/home/FinalCta';
import { Button } from '../components/ui/Button';
import { TextArea, TextField } from '../components/ui/Field';
import { Placeholder } from '../components/ui/Fill';
import { SOCIAL_ICONS } from '../components/ui/SocialIcons';
import { SITE } from '../config/site';
import { FAQ_ALL } from '../content/pageContent';
import { fillText } from '../content/fill';
import { useApiMutation } from '../hooks/useApiMutation';
import { getTracking } from '../utils/tracking';
import socialPattern from '../assets/images/social-pattern.svg';

const LABELS = { linkedin: 'LinkedIn', facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube' };
const FILL = <span className="text-accent">[FILL]</span>;

/**
 * Contact Us form: emails sales and is saved in the admin panel (SOT-C-nnnn).
 * Fields show their name inside the box, as in the wireframe (aria-label keeps them named for screen readers).
 * The backend requires consent, so the consent tick stays as one small line above Send.
 */
function ContactForm() {
  const [f, setF] = useState({ name: '', email: '', phone: '', role: '', message: '', consent: false });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState('');
  const { mutate, isLoading, error } = useApiMutation('sendContact');
  const bind = (k) => ({ value: f[k], error: errors[k], onChange: (e) => { setF({ ...f, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }); } });
  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) er.email = 'Please enter a valid email.';
    if (f.message.trim().length < 2) er.message = 'Please write a short message.';
    if (!f.consent) er.consent = 'Please tick the box to continue.';
    setErrors(er);
    if (Object.keys(er).length) return;
    try { const r = await mutate({ ...f, ...getTracking() }); setDone(r?.ref || 'SOT-C'); } catch (err) { if (err?.data?.field) setErrors({ [err.data.field]: err.message }); }
  };
  if (done) return <div role="status" className="py-4"><CheckCircle2 className="h-8 w-8 text-mint-ink" aria-hidden="true" /><p className="mt-3 text-lg font-bold text-fg">Thank you. Your message {done} is with our team.</p></div>;
  return (
    <form onSubmit={submit} noValidate className="grid gap-3">
      <TextField id="ct-name" aria-label="Name" placeholder="Name" autoComplete="name" {...bind('name')} />
      <TextField id="ct-email" aria-label="Work email" placeholder="Work email" type="email" autoComplete="email" {...bind('email')} />
      <TextField id="ct-phone" aria-label="Phone (optional)" placeholder="Phone (optional)" type="tel" autoComplete="tel" {...bind('phone')} />
      <TextField id="ct-role" aria-label="I am a… (brand / agency / other)" placeholder="I am a… (brand / agency / other)" {...bind('role')} />
      <TextArea id="ct-msg" aria-label="Message" placeholder="Message" rows={3} maxLength={2000} {...bind('message')} />
      <label className="flex items-start gap-2 text-xs text-fg-subtle">
        <input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} className="mt-0.5 accent-brand" />
        <span>I agree to the <Link to="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.</span>
      </label>
      {errors.consent && <p role="alert" className="-mt-1 text-xs font-semibold text-coral-ink">{errors.consent}</p>}
      {error && !error?.data?.field && <p role="alert" className="text-sm font-semibold text-coral-ink">{error.message}</p>}
      <Button type="submit" size="lg" disabled={isLoading}>{isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Send</Button>
    </form>
  );
}

/** /contact: built exactly from the spec wireframe (page 25, blocks 1–5). */
export function ContactPage() {
  usePageMeta('Contact Us', 'Talk to a real person at Spot On Top: sales@spotontop.com, Mumbai.');
  // Company accounts only. The founder's LinkedIn was removed from this block on request (15 Dec 2026); it stays in the footer.
  // A network without a URL still shows its icon, but not as a link (same as the footer).
  const social = Object.entries(SITE.social.company).map(([k, url]) => [k, k, url, `Spot On Top on ${LABELS[k] || k}`]);
  return (
    <>
      {/* 1 · Hero */}
      <PageHero kicker="Contact Us" titleFill="F073" introFill="F073_INTRO" introSlot="One line" />

      {/* 2 · Form (left) and direct (right) */}
      <Block tone="a">
        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="rounded-lg border border-line bg-ink-800 p-5 sm:p-7">
            <h2 className="mb-5 text-2xl font-extrabold tracking-[-0.02em] text-fg">Send us a message</h2>
            <ContactForm />
          </div>
          <div className="lg:pt-2">
            <p className="caps text-[11px] font-extrabold text-accent sm:text-xs">Direct</p>
            {fillText('NEW_CONTACT_DIRECT')
              ? <p className="mt-4 leading-relaxed text-fg">{fillText('NEW_CONTACT_DIRECT')}</p>
              : <TextLines count={3} className="mt-4" label="Intro text to be supplied" />}
            <ul className="mt-5 space-y-1.5 text-fg">
              <li><a href={`mailto:${SITE.emails.sales}`} className="text-accent hover:underline">{SITE.emails.sales}</a></li>
              <li>{SITE.emails.ceo.replace(/^ceo/, 'CEO')}</li>
              <li>Phone / WhatsApp {fillText('F074') || FILL}</li>
              <li>Reply time: {fillText('F076') || <span className="text-accent">[CONFIRM]</span>}</li>
            </ul>
          </div>
        </div>
      </Block>

      {/* 3 · Find us: write to us (left), social links (right). The office photo was removed in the rebrand. */}
      <Block id="find-us" kicker="Find us" tone="b">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex min-h-[140px] flex-col items-center justify-center rounded-lg border border-line bg-ink-800 p-5 text-center">
            <Mail className="h-9 w-9 text-accent" strokeWidth={1.75} aria-hidden="true" />
            <p className="mt-3 text-lg font-extrabold text-fg">Write to us</p>
            <a href={`mailto:${SITE.emails.sales}`} className="mt-1 text-accent hover:underline">{SITE.emails.sales}</a>
          </div>
          {social.length ? (
            <div className="relative flex min-h-[140px] flex-col items-center justify-center overflow-hidden rounded-lg border border-line bg-ink-800 p-5 text-center">
              {/* Decorative social-media pattern, kept faint so the icons stay the focus. */}
              <img src={socialPattern} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover opacity-20" />
              <p className="caps relative text-[11px] font-extrabold text-accent">Social links</p>
              <ul className="relative mt-4 flex flex-wrap items-center justify-center gap-3">
                {social.map(([k, network, url, label]) => (
                  <li key={k}>
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        title={label}
                        className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-ink-900 text-fg transition-colors hover:border-brand hover:text-accent [&>svg]:h-6 [&>svg]:w-6"
                      >
                        {SOCIAL_ICONS[network]}
                      </a>
                    ) : (
                      <span role="img" aria-label={label} className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-ink-900 text-fg [&>svg]:h-6 [&>svg]:w-6">
                        {SOCIAL_ICONS[network]}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : <Placeholder id="F077" label="Social links" note="Instagram · LinkedIn · Facebook · YouTube [FILL]" className="min-h-[140px]" />}
        </div>
      </Block>

      {/* 4 · FAQ (all questions) */}
      <Block id="faq" kicker="FAQ (all questions)" tone="a">
        <FaqList items={FAQ_ALL} idPrefix="contact-faq" />
      </Block>

      {/* 5 · Closing */}
      <FinalCta id="contact-cta" title="Prefer to book now?" secondary={null} />
    </>
  );
}
