import { useRef, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Loader2 } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useApiQuery } from '../../hooks/useApiQuery';
import { Link } from 'react-router-dom';
import { SITE } from '../../config/site';
import { getTracking } from '../../utils/tracking';
import { rules, validate } from '../../utils/validation';
import { Button } from '../ui/Button';
import { SelectField, TextField } from '../ui/Field';
import { Container } from '../ui/Container';

const EMPTY = { firstName: '', lastName: '', email: '', role: '', website: '' }; // website = honeypot

const NEXT_STEPS = [
  'Early product updates and marketplace previews by email',
  'First look when real placements open',
  'Founding-rate invitation before public launch',
];

const RULES = {
  firstName: rules.required('your first name'),
  lastName: rules.required('your last name'),
  email: rules.email,
  role: (value) => (value ? '' : 'Choose how you are joining.'),
};

export function JoinWaitlist() {
  const { showToast } = useUI();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState('');
  const [submitted, setSubmitted] = useState(null);
  const refs = { firstName: useRef(null), lastName: useRef(null), email: useRef(null), role: useRef(null) };

  const onChange = (field) => (event) => {
    const value = event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    if (touched[field]) setErrors((current) => ({ ...current, [field]: RULES[field](value) }));
  };

  const onBlur = (field) => () => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors((current) => ({ ...current, [field]: RULES[field](values[field]) }));
  };

  // GET /waitlist/options → { roles, perks }  ·  POST /waitlist
  const optionsQuery = useApiQuery('waitlistOptions');
  const roles = optionsQuery.data?.roles ?? [];
  const perks = optionsQuery.data?.perks ?? [];
  const join = useApiMutation('joinWaitlist');

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = validate(values, RULES);
    setErrors(found);
    setTouched({ firstName: true, lastName: true, email: true, role: true });
    const firstInvalid = Object.keys(RULES).find((field) => found[field]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      return;
    }
    // Without the consent tick the form does not send.
    if (!consent) {
      setConsentError('Please tick the box to agree to the Privacy Policy.');
      return;
    }
    const role = roles.find((item) => item.value === values.role);
    const payload = {
      name: `${values.firstName.trim()} ${values.lastName.trim()}`.trim(),
      email: values.email.trim(),
      role: role?.label ?? values.role,
      consent: true,
      website: values.website, // honeypot
      ...getTracking(),
    };
    let response;
    try {
      response = await join.mutate(payload); // POST /api/waitlist: saved in the admin panel, both sides get an email
    } catch {
      return; // join.error is shown above the submit button
    }
    setSubmitted({ firstName: values.firstName.trim(), email: payload.email, ref: response?.ref });
    showToast(`You're on the list, ${values.firstName.trim()}.`);
  };

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setTouched({});
    setConsent(false);
    setSubmitted(null);
    join.reset();
  };

  return (
    <section id="join" aria-labelledby="join-title" className="bg-gradient-to-br from-gold-hover to-gold-deep py-20 text-navy sm:py-24">
      <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,660px)]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-navy/80 sm:text-[13px]">Join Spot On Top</p>
          <h2 id="join-title" className="mt-4 text-[40px] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[56px] lg:text-[64px]">
            Make your next
            <br />
            move visible.
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-navy/85 sm:text-lg">
            Join the demo waitlist as a brand, creator or advertising partner and explore what the marketplace could become.
          </p>
          <ul className="mt-8 space-y-4">
            {perks.map((perk) => (
              <li key={perk} className="flex items-center gap-3 text-[15px] font-medium">
                <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        <div className="force-dark bg-ink-900 p-6 text-fg sm:p-7">
          {submitted ? (
            <div className="flex min-h-[360px] animate-scale-in flex-col items-center justify-center text-center" role="status">
              <CheckCircle2 className="h-12 w-12 text-mint-ink" aria-hidden="true" />
              <h3 className="mt-5 text-2xl font-extrabold">You are on the list, {submitted.firstName}</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-fg-muted">
                Your reference is <b className="text-fg">{submitted.ref}</b>. We sent a confirmation to <b className="text-fg">{submitted.email}</b>. Check spam if you do not see it.
              </p>
              <ol className="mt-5 list-decimal space-y-1 pl-5 text-left text-sm text-fg-muted">
                {NEXT_STEPS.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <p className="mt-5 text-xs text-fg-subtle">Remove your details any time: {SITE.emails.sales}</p>
              <Button variant="outline" className="mt-6" onClick={reset}>
                Add another person
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate aria-describedby="join-note">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  ref={refs.firstName}
                  id="join-first"
                  label="First name"
                  placeholder="First name"
                  autoComplete="given-name"
                  value={values.firstName}
                  onChange={onChange('firstName')}
                  onBlur={onBlur('firstName')}
                  error={errors.firstName}
                  surface="raised"
                />
                <TextField
                  ref={refs.lastName}
                  id="join-last"
                  label="Last name"
                  placeholder="Last name"
                  autoComplete="family-name"
                  value={values.lastName}
                  onChange={onChange('lastName')}
                  onBlur={onBlur('lastName')}
                  error={errors.lastName}
                  surface="raised"
                />
              </div>
              <TextField
                ref={refs.email}
                id="join-email"
                className="mt-5"
                type="email"
                label="Work email"
                placeholder="you@company.com"
                autoComplete="email"
                value={values.email}
                onChange={onChange('email')}
                onBlur={onBlur('email')}
                error={errors.email}
                surface="raised"
              />
              <SelectField
                ref={refs.role}
                id="join-role"
                className="mt-5"
                label="I’m joining as"
                placeholder="Select a role"
                options={roles}
                disabled={roles.length === 0}
                value={values.role}
                onChange={onChange('role')}
                onBlur={onBlur('role')}
                error={errors.role}
                surface="raised" inputClassName="text-base"
              />
              {/* Honeypot: invisible to people; bots fill it and the server ignores them. */}
              <input type="text" name="website" value={values.website} onChange={onChange('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 opacity-0" />
              <label className="mt-5 flex items-start gap-3 text-[13px] leading-relaxed text-fg-muted">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => {
                    setConsent(event.target.checked);
                    if (event.target.checked) setConsentError('');
                  }}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#FFC72C]"
                />
                <span>
                  I agree to the <Link to="/privacy" target="_blank" className="text-accent underline">Privacy Policy</Link>.
                </span>
              </label>
              {consentError && <p role="alert" className="mt-2 text-xs font-semibold text-coral-ink">{consentError}</p>}
              {join.error && (
                <p role="alert" className="mt-5 text-sm font-semibold text-coral-ink">
                  {join.error.message || 'Something went wrong. Please try again.'}
                </p>
              )}
              <Button type="submit" variant="light" size="md" className="mt-7 w-full" disabled={join.isLoading}>
                {join.isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Joining…
                  </>
                ) : (
                  <>
                    Join the demo waitlist <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
              <p id="join-note" className="mt-5 text-[11px] text-fg-muted">
                We use your details only to send updates. See the{' '}
                <Link to="/privacy" className="text-accent underline">Privacy Policy</Link>.
              </p>
            </form>
          )}
        </div>
      </Container>
    </section>
  );
}
