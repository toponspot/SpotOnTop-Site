import { useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { SITE } from '../../config/site';
import { useSettings } from '../../context/SettingsContext';
import { quoteLines } from '../../utils/quote';
import { rules, validate } from '../../utils/validation';
import { Button } from '../ui/Button';
import { TextField } from '../ui/Field';
import { Modal } from '../ui/Modal';

const EMPTY = { name: '', email: '', phone: '', company: '', consent: false, website: '' };
const RULES = { name: rules.required('your name'), email: rules.email };

/**
 * "Your details" window opened by Request quote: name, work email, phone, company and a consent tick.
 * `onSubmit(contact)` sends the request (the parent builds the quote and calls the backend) and throws on failure.
 */
export function QuoteDetailsModal({ open, onClose, breakdown, brandName, onSubmit, loading, error }) {
  const { formatPrice } = useSettings();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [consentError, setConsentError] = useState('');
  const refs = { name: useRef(null), email: useRef(null) };

  const change = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setValues((cur) => ({ ...cur, [field]: value }));
    if (errors[field]) setErrors((cur) => ({ ...cur, [field]: RULES[field]?.(value) ?? '' }));
    if (field === 'consent' && value) setConsentError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(values, RULES);
    setErrors(found);
    const first = Object.keys(RULES).find((field) => found[field]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    if (!values.consent) {
      setConsentError('Please tick the consent box.');
      return;
    }
    await onSubmit({
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      company: values.company.trim(),
      consent: true,
      website: values.website, // honeypot
    }).catch(() => {});
  };

  if (!breakdown) return null;
  const total = formatPrice(breakdown.total);
  return (
    <Modal open={open} onClose={onClose} title="Your details" description="We will send a written quote within 24 hours.">
      <form onSubmit={submit} noValidate>
        <div className="rounded-lg border border-line bg-ink-900 p-3.5 text-sm text-fg-muted">
          <b className="text-fg">{breakdown.slot.name}</b> · {breakdown.duration.label} · {breakdown.audience.label}
          <br />
          {brandName && <>Brand: <b className="text-fg">{brandName}</b> · </>}
          Estimate: <b className="text-accent">{total}</b> {breakdown.taxesAsApplicable ? '(taxes as applicable)' : '(incl. GST)'}
          <span className="sr-only">{quoteLines(breakdown).length} lines</span>
        </div>
        <div className="mt-5 space-y-4">
          <TextField ref={refs.name} id="qd-name" label="Your name" autoComplete="name" value={values.name} onChange={change('name')} error={errors.name} />
          <TextField ref={refs.email} id="qd-email" type="email" label="Work email" autoComplete="email" value={values.email} onChange={change('email')} error={errors.email} />
          <TextField id="qd-phone" type="tel" label="Phone (optional)" autoComplete="tel" value={values.phone} onChange={change('phone')} />
          <TextField id="qd-company" label="Company" autoComplete="organization" value={values.company} onChange={change('company')} />
          {/* Honeypot: invisible to people, bots fill it and are ignored by the server. */}
          <input type="text" name="website" value={values.website} onChange={change('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 opacity-0" />
        </div>
        <label className="mt-5 flex items-start gap-3 text-[13px] leading-relaxed text-fg-muted">
          <input type="checkbox" checked={values.consent} onChange={change('consent')} className="mt-1 h-4 w-4 shrink-0 accent-[#FFC72C]" />
          <span>
            I agree that {SITE.company} may store my details to reply to this request, as described in the{' '}
            <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-accent underline">Privacy Policy</a> and{' '}
            <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-accent underline">Terms</a>.
          </span>
        </label>
        {consentError && <p role="alert" className="mt-2 text-xs font-semibold text-coral-ink">{consentError}</p>}
        {error && <p role="alert" className="mt-4 text-sm font-semibold text-coral-ink">{error.message || 'Could not send. Please email sales@spotontop.com.'}</p>}
        <Button type="submit" size="lg" className="mt-5 w-full" disabled={loading}>
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…</> : 'Send request'}
        </Button>
        <p className="mt-3 text-center text-xs text-fg-muted">Quote request only. Nothing is reserved or charged until we confirm in writing.</p>
      </form>
    </Modal>
  );
}
