import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApiMutation } from '../../hooks/useApiMutation';
import { catalogGroups } from '../../utils/catalog';
import { cn } from '../../utils/cn';
import { getTracking } from '../../utils/tracking';
import { Button } from '../ui/Button';
import { SelectField, TextField, inputClasses } from '../ui/Field';
import { Modal } from '../ui/Modal';

/* Book a spot (final build spec v2, section 9). No price anywhere: the quote is emailed after the team prepares it. */
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const MAX_IMAGE = 1.2 * 1024 * 1024;
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const PLACEMENTS = [
  { value: 'home-top', label: 'Home top' },
  { value: 'home-middle', label: 'Home middle' },
  { value: 'category', label: 'Category page' },
  { value: 'article-inline', label: 'Article inline' },
  { value: 'newsletter', label: 'Newsletter' },
  { value: 'founder-story', label: 'Founder story' },
];
const DURATIONS = [1, 3, 6, 12].map((m) => ({ value: String(m), label: `${m} month${m === 1 ? '' : 's'}` }));
const COUNTRIES = [{ value: 'IN', label: 'India' }, { value: 'US', label: 'USA' }, { value: 'OT', label: 'Other' }];
const AUDIENCES = [{ value: 'IN', label: 'India' }, { value: 'US', label: 'USA' }, { value: 'BOTH', label: 'India and USA' }];
const BANNER_MODES = [{ value: 'upload', label: 'Upload my own' }, { value: 'custom', label: 'Design it for me' }];

const EMPTY = {
  brand_name: '', company_name: '', catalog_main: '', catalog_second: '', gstin: '', country: 'IN', website: '',
  placement: 'home-top', duration_months: '3', audience: 'IN', banner_mode: 'upload', name: '', email: '', phone: '', consent: false,
};

function CatalogSelect({ id, label, value, onChange, error, optional, exclude }) {
  return (
    <div>
      <label htmlFor={id} className="caps mb-2 block text-[11px] font-extrabold text-fg-muted">{label}</label>
      <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(inputClasses, 'h-12 cursor-pointer appearance-none bg-ink-900 pr-10', !value && 'text-fg-subtle', error && 'border-coral')}
      >
        <option value="">{optional ? 'None' : 'Choose a catalog'}</option>
        {catalogGroups().map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.options.filter((o) => o.value !== exclude).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </optgroup>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-semibold text-coral-ink">{error}</p>}
    </div>
  );
}

/** Desktop: a centred pop-up. Mobile: a slide-up panel (the Modal is a bottom sheet under 640 px). Opens only after a tap. */
export function BookSpotModal({ open, onClose, prefill }) {
  const [form, setForm] = useState(EMPTY);
  const [image, setImage] = useState(null); // { name, dataUrl }
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const { mutate, isLoading, error, reset } = useApiMutation('createEnquiry');

  useEffect(() => {
    if (!open) return;
    setForm({ ...EMPTY, ...(prefill || {}) });
    setImage(null);
    setErrors({});
    setDone(null);
    reset();
  }, [open, prefill, reset]);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const input = (key) => ({ value: form[key], onChange: (e) => set(key)(e.target.value), error: errors[key] });

  const onFile = (file) => {
    if (!file) { setImage(null); return; }
    if (!IMAGE_TYPES.includes(file.type)) { setErrors((e) => ({ ...e, banner_image: 'Use a PNG, JPG or WebP image.' })); return; }
    if (file.size > MAX_IMAGE) { setErrors((e) => ({ ...e, banner_image: 'Image is larger than 1.2 MB.' })); return; }
    const reader = new FileReader();
    reader.onload = () => { setImage({ name: file.name, dataUrl: String(reader.result) }); setErrors((e) => ({ ...e, banner_image: undefined })); };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const e = {};
    const gst = form.gstin.trim().toUpperCase().replace(/\s+/g, '');
    if (form.brand_name.trim().length < 2) e.brand_name = 'Please enter your brand name.';
    if (form.company_name.trim().length < 2) e.company_name = 'Please enter the company (legal) name.';
    if (!form.catalog_main) e.catalog_main = 'Please choose a catalog.';
    if (form.catalog_second && form.catalog_second === form.catalog_main) e.catalog_second = 'Choose a different second catalog.';
    if (form.country === 'IN' && gst && !GSTIN_RE.test(gst)) e.gstin = 'That GST number does not look right (15 characters, e.g. 27ABCDE1234F1Z5). You can also clear it.';
    if (form.website && !/^https?:\/\/\S+\.\S+/i.test(form.website.trim())) e.website = 'Start with https://';
    if (!form.name.trim()) e.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) e.email = 'Please enter a valid work email.';
    if (!form.consent) e.consent = 'Please tick the box to continue.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    try {
      const result = await mutate({
        ...form,
        gstin: form.country === 'IN' ? form.gstin.trim().toUpperCase().replace(/\s+/g, '') : '',
        duration_months: Number(form.duration_months),
        banner_image: form.banner_mode === 'upload' && image ? image.dataUrl : '',
        ...getTracking(),
      });
      setDone(result?.ref || 'SOT-Q');
    } catch (err) {
      if (err?.data?.field) setErrors((e) => ({ ...e, [err.data.field]: err.message }));
    }
  };

  return (
    <Modal open={open} onClose={onClose} size="lg" title={done ? 'Thank you' : 'Book a spot'} description={done ? undefined : 'Takes about a minute. No price here: we email your quote.'}>
      {done ? (
        <div className="py-4 text-center" role="status">
          <CheckCircle2 className="mx-auto h-10 w-10 text-mint-ink" aria-hidden="true" />
          <p className="mt-4 text-lg font-bold text-fg">Thank you, your request {done} is with our team.</p>
          <p className="mt-2 text-sm text-fg-muted">We have emailed you a copy. Our team will reply with your quote.</p>
          <Button className="mt-6" onClick={onClose}>Close</Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
          <TextField id="bk-brand" label="Brand name" autoComplete="organization" maxLength={120} {...input('brand_name')} />
          <TextField id="bk-company" label="Company name (legal)" maxLength={160} {...input('company_name')} />
          <CatalogSelect id="bk-cat" label="Catalog" value={form.catalog_main} onChange={set('catalog_main')} error={errors.catalog_main} />
          <CatalogSelect id="bk-cat2" label="Second catalog (optional)" value={form.catalog_second} onChange={set('catalog_second')} error={errors.catalog_second} optional exclude={form.catalog_main} />
          <SelectField id="bk-country" label="Country" options={COUNTRIES} {...input('country')} />
          {form.country === 'IN' ? (
            <TextField id="bk-gst" label="GST number (optional)" placeholder="15 characters" maxLength={20} autoCapitalize="characters" {...input('gstin')}
              onChange={(e) => set('gstin')(e.target.value.toUpperCase())} hint={!errors.gstin ? 'Leave empty if you do not have one.' : undefined} />
          ) : (
            <TextField id="bk-web-alt" label="Website (optional)" type="url" placeholder="https://" {...input('website')} />
          )}
          <SelectField id="bk-where" label="Where" options={PLACEMENTS} {...input('placement')} />
          <SelectField id="bk-long" label="How long" options={DURATIONS} {...input('duration_months')} />
          <SelectField id="bk-aud" label="Audience" options={AUDIENCES} {...input('audience')} />
          <SelectField id="bk-mode" label="Banner" options={BANNER_MODES} {...input('banner_mode')} />
          {form.banner_mode === 'upload' && (
            <div className="sm:col-span-2">
              <label htmlFor="bk-file" className="caps mb-2 block text-[11px] font-extrabold text-fg-muted">Banner image (optional now)</label>
              <input id="bk-file" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => onFile(e.target.files?.[0])}
                className={cn(inputClasses, 'bg-ink-900 py-3 file:mr-3 file:rounded-md file:border-0 file:bg-ink-750 file:px-3 file:py-1 file:text-fg')} aria-describedby="bk-file-hint" />
              <p id="bk-file-hint" className={cn('mt-1.5 text-xs', errors.banner_image ? 'font-semibold text-coral-ink' : 'text-fg-subtle')}>
                {errors.banner_image || 'PNG, JPG or WebP, up to 1.2 MB. Recommended 1200 × 628 px. You can also send it later.'}
              </p>
            </div>
          )}
          {form.country === 'IN' && <TextField id="bk-web" label="Website (optional)" type="url" placeholder="https://" className="sm:col-span-2" {...input('website')} />}
          <TextField id="bk-name" label="Your name" autoComplete="name" maxLength={120} {...input('name')} />
          <TextField id="bk-email" label="Work email" type="email" autoComplete="email" maxLength={160} {...input('email')} />
          <TextField id="bk-phone" label="Phone (optional)" type="tel" autoComplete="tel" maxLength={30} className="sm:col-span-2" {...input('phone')} />
          <div className="sm:col-span-2">
            <label className="flex items-start gap-3 text-sm text-fg-muted">
              <input type="checkbox" checked={form.consent} onChange={(e) => set('consent')(e.target.checked)} className="mt-1 h-4 w-4 accent-[#FFC72C]" aria-describedby={errors.consent ? 'bk-consent-error' : undefined} />
              <span>I agree to the <Link to="/terms" className="text-accent underline underline-offset-2" onClick={onClose}>Terms</Link> and the{' '}
                <Link to="/privacy" className="text-accent underline underline-offset-2" onClick={onClose}>Privacy Policy</Link>.</span>
            </label>
            {errors.consent && <p id="bk-consent-error" role="alert" className="mt-1.5 text-xs font-semibold text-coral-ink">{errors.consent}</p>}
          </div>
          {error && !error?.data?.field && <p role="alert" className="text-sm font-semibold text-coral-ink sm:col-span-2">{error.message}</p>}
          <Button type="submit" size="lg" className="sm:col-span-2" disabled={isLoading}>
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Submit for approval
          </Button>
          <p className="text-center text-xs text-fg-subtle sm:col-span-2">Nothing is reserved or charged until we confirm in writing.</p>
        </form>
      )}
    </Modal>
  );
}
