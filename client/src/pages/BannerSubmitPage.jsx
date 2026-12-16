import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { SITE } from '../config/site';
import { extraPrice, slotPrice } from '../demo-data/priceBook';
import { useApiMutation } from '../hooks/useApiMutation';
import { callApi } from '../services/api';
import { cn } from '../utils/cn';
import { getTracking } from '../utils/tracking';
import { isEmail } from '../utils/validation';
import '../styles/banner-submit.css';

/** Same ids and prices as server/src (banners) (the server's price list is the one that counts). */
const PLACEMENTS = [
  { value: 'home-top', label: 'Home top banner', price: slotPrice('home-top').INR },
  { value: 'home-middle', label: 'Home middle banner', price: slotPrice('home-middle').INR },
  { value: 'article-inline', label: 'Article inline', price: slotPrice('article-inline').INR },
  { value: 'newsletter', label: 'Newsletter mention', price: slotPrice('newsletter').INR },
  { value: 'founder-story', label: 'Founder story', price: extraPrice('founder').INR },
  { value: 'report', label: 'Monthly report mention', price: extraPrice('report').INR },
];
const MONTHS = [1, 3, 6, 12].map((m) => ({ value: String(m), label: `${m} ${m === 1 ? 'month' : 'months'}` }));
const MAX_IMAGE = 1.2 * 1024 * 1024;
const PITCH_MAX = 120;

/** Readable text colour on the chosen banner colour. */
function inkOn(hex) {
  const channel = (i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5) > 0.35 ? '#1A1A1A' : '#FFFFFF';
}

const PREVIEW_TABS = [
  { id: 'home', label: 'Homepage banner' },
  { id: 'list', label: 'Directory' },
  { id: 'news', label: 'Newsletter' },
  { id: 'soc', label: 'Social post' },
];

/** One set of details, shown the way each place would show it ("edit once, update everywhere"). */
function Preview({ view, brand, pitch, logo, image, placementLabel }) {
  const name = brand || 'Your brand';
  const line = pitch || 'Your one-line pitch goes here';
  if (view === 'list')
    return (
      <div className="b-list">
        <div className="lg">{logo ? <img src={logo} alt="" /> : name[0]}</div>
        <div>
          <b>{name}</b>
          <div className="ds">{line}</div>
        </div>
      </div>
    );
  if (view === 'news')
    return (
      <div className="b-news">
        <small>SPONSORED</small>
        <b>{name}</b>
        {line}
      </div>
    );
  if (view === 'soc')
    return (
      <div className="b-soc">
        <div className="h"><i />{name}</div>
        <div className="im">{image ? <img src={image} alt="" /> : line}</div>
        <p className="c"><b>{name}</b> {line}</p>
      </div>
    );
  return (
    <div className={cn('b-home', image && 'wi')}>
      {image && <img className="bg" src={image} alt="" />}
      <div className="t">SPONSORED · {placementLabel.toUpperCase()}</div>
      <h3>{name}</h3>
      <p>{line}</p>
      <span className="cta">Visit →</span>
    </div>
  );
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function Done({ title, children }) {
  return (
    <div role="status" className="done">
      <div className="tick" aria-hidden="true">✓</div>
      <h1>{title}</h1>
      <p className="sub">{children}</p>
      <Link to="/" className="btn">Back to Spot On Top</Link>
    </div>
  );
}

export function BannerSubmitPage() {
  const [params] = useSearchParams();
  const token = params.get('t');
  const editing = Boolean(token);
  const [v, setV] = useState({
    brand: '', company: '', pitch: '', name: '', email: '', phone: '', website: '',
    placement: PLACEMENTS.some((p) => p.value === params.get('placement')) ? params.get('placement') : 'home-middle',
    months: '3', start: '', accent: '#7B2FF7', rights: false, consent: false, hp: '',
  });
  const [img, setImg] = useState({ logo: '', image: '' });
  const [view, setView] = useState('home');
  const [errors, setErrors] = useState({});
  const [loadState, setLoadState] = useState(editing ? 'loading' : 'ready'); // loading | ready | invalid
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(null);
  const submit = useApiMutation(editing ? 'saveBannerEdit' : 'submitBanner');
  const firstRef = useRef(null);
  const set = (key) => (event) => setV((cur) => ({ ...cur, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));

  useEffect(() => {
    document.title = `${editing ? 'Edit your banner' : 'Place your banner'} · Spot On Top`;
    window.scrollTo(0, 0);
  }, [editing]);

  // Edit mode: the private link loads the banner. Brand and company are shown locked.
  useEffect(() => {
    if (!editing) return;
    callApi('bannerForEdit', { token })
      .then((b) => {
        setV((cur) => ({ ...cur, brand: b.brandName, company: b.company, pitch: b.pending?.pitch || b.pitch, email: b.pending?.email || b.email }));
        setImg({ logo: b.logo || '', image: b.image || '' });
        setPending(Boolean(b.pending));
        setLoadState('ready');
      })
      .catch(() => setLoadState('invalid'));
  }, [editing, token]);

  const placement = PLACEMENTS.find((p) => p.value === v.placement);
  const estimate = placement.price * Number(v.months);

  const onFile = (key) => async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE) {
      setErrors((cur) => ({ ...cur, [key]: 'Image is larger than 1.2 MB.' }));
      event.target.value = '';
      return;
    }
    setErrors((cur) => ({ ...cur, [key]: '' }));
    const data = await readImage(file);
    setImg((cur) => ({ ...cur, [key]: data }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = {};
    if (!editing) {
      if (!v.brand.trim()) found.brand = 'Enter your brand name.';
      if (!v.company.trim()) found.company = 'Enter your company name.';
      if (!v.name.trim()) found.name = 'Enter your name.';
      if (!v.rights || !v.consent) found.boxes = 'Please tick both boxes.';
    }
    if (!v.pitch.trim()) found.pitch = 'Write a one-line pitch.';
    if (!isEmail(v.email)) found.email = 'Enter an email address like name@company.com.';
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      if (editing) {
        const res = await submit.mutate({ token, pitch: v.pitch.trim(), email: v.email.trim(), image: img.image.startsWith('data:') ? img.image : undefined });
        setDone({ title: 'Saved', text: res?.message || 'Your changes will go live after our team approves them (within 24 hours).' });
      } else {
        const res = await submit.mutate({
          brand_name: v.brand.trim(), company: v.company.trim(), name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(),
          site_url: v.website.trim(), placement: v.placement, months: v.months, start_date: v.start, pitch: v.pitch.trim(), accent: v.accent,
          logo: img.logo, image: img.image, consent: true, rights: true, website: v.hp,
          utm_source: getTracking().utm_source, utm_campaign: getTracking().utm_campaign,
        });
        setDone({ title: `Banner ${res.ref} received`, text: `We sent a confirmation to ${v.email.trim()}, with your private edit link. We review within 24 hours. No payment is taken now.` });
      }
    } catch {
      /* submit.error is shown above the button */
    }
  };

  const heading = useMemo(
    () => (editing
      ? ['Edit your banner', 'Change it once. We update it everywhere.', 'You can change your pitch, contact email and banner image. Changes go live after our team approves them (within 24 hours).']
      : ['Place your banner', 'Fill in once. We show it everywhere.', 'Your details become the homepage banner, your directory listing, the newsletter mention and a social post. We review within 24 hours. You pay by bank transfer or UPI only after we approve.']),
    [editing],
  );

  const field = (id, label, key, props = {}) => (
    <div>
      <label className="fl" htmlFor={id}>{label}</label>
      <input id={id} type="text" className={cn('in', errors[key] && 'bad')} value={v[key]} onChange={set(key)} aria-invalid={Boolean(errors[key])} {...props} />
      {errors[key] && <p role="alert" className="err">{errors[key]}</p>}
    </div>
  );

  return (
    <section className="sot-bs" aria-labelledby="submit-title">
      {loadState === 'invalid' ? (
        <div className="wrap" style={{ display: 'block' }}><Done title="Link not found">This edit link is not valid. Email {SITE.emails.sales} and we will help.</Done></div>
      ) : done ? (
        <div className="wrap" style={{ display: 'block' }}><Done title={done.title}>{done.text}</Done></div>
      ) : loadState === 'loading' ? (
        <div className="wrap" style={{ display: 'block' }}>
          <p role="status" className="sub" style={{ textAlign: 'center', padding: '80px 0' }}><Loader2 className="mx-auto mb-3 h-6 w-6 animate-spin" aria-hidden="true" />Loading your banner…</p>
        </div>
      ) : (
        <div className="wrap">
          <form onSubmit={onSubmit} noValidate>
            <p className="eyebrow">{heading[0]}</p>
            <h1 id="submit-title">{heading[1]}</h1>
            <p className="sub">{heading[2]}</p>

            <div className="r2">
              <div>
                {field('b-brand', 'Brand name', 'brand', { ref: firstRef, readOnly: editing, maxLength: 80, placeholder: 'Harlow & Pine' })}
                {editing && <div className="lock">🔒 Locked after verification. To change, write to {SITE.emails.sales}.</div>}
              </div>
              {!editing && field('b-company', 'Company name', 'company', { maxLength: 120, placeholder: 'Harlow & Pine Pvt Ltd' })}
            </div>
            <label className="fl" htmlFor="b-pitch">One-line pitch <span className="cnt">{v.pitch.length}/{PITCH_MAX}</span></label>
            <input id="b-pitch" type="text" className={cn('in', errors.pitch && 'bad')} value={v.pitch} onChange={set('pitch')} maxLength={PITCH_MAX} placeholder="Good things. Worth passing around." aria-invalid={Boolean(errors.pitch)} />
            {errors.pitch && <p role="alert" className="err">{errors.pitch}</p>}
            <div className="r2">
              {!editing && field('b-name', 'Your name', 'name', { maxLength: 100, autoComplete: 'name' })}
              {field('b-email', 'Contact email', 'email', { type: 'email', maxLength: 160, autoComplete: 'email' })}
            </div>

            {!editing && (
              <>
                <div className="r2">
                  {field('b-phone', 'Phone', 'phone', { type: 'tel', maxLength: 30, autoComplete: 'tel' })}
                  {field('b-site', 'Website (optional)', 'website', { type: 'url', placeholder: 'https://' })}
                </div>
                <div className="r2">
                  <div>
                    <label className="fl" htmlFor="b-placement">Where</label>
                    <select id="b-placement" className="in" value={v.placement} onChange={set('placement')}>
                      {PLACEMENTS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="fl" htmlFor="b-months">How long</label>
                    <select id="b-months" className="in" value={v.months} onChange={set('months')}>
                      {MONTHS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="r2">
                  {field('b-start', 'Preferred start date', 'start', { type: 'date' })}
                  <div>
                    <label className="fl" htmlFor="b-accent">Banner colour</label>
                    <input id="b-accent" type="color" className="in" value={v.accent} onChange={set('accent')} />
                  </div>
                </div>
                <label className="fl" htmlFor="b-logo">Logo (PNG, JPG or WebP, up to 1.2 MB)</label>
                <input id="b-logo" type="file" className="in" accept="image/png,image/jpeg,image/webp" onChange={onFile('logo')} />
                {errors.logo && <p role="alert" className="err">{errors.logo}</p>}
              </>
            )}
            <label className="fl" htmlFor="b-image">Banner image (optional)</label>
            <input id="b-image" type="file" className="in" accept="image/png,image/jpeg,image/webp" onChange={onFile('image')} />
            {errors.image && <p role="alert" className="err">{errors.image}</p>}

            {!editing && (
              <>
                <p className="note">Estimated price: ₹{estimate.toLocaleString('en-IN')} before GST. Final amount is confirmed by our team.</p>
                <label className="chk">
                  <input type="checkbox" checked={v.rights} onChange={set('rights')} />
                  <span>I own this content or have the right to use it. It follows the content rules in the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms</a>.</span>
                </label>
                <label className="chk">
                  <input type="checkbox" checked={v.consent} onChange={set('consent')} />
                  <span>I agree that {SITE.company} may store my details to reply and process this banner (<a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>).</span>
                </label>
                {/* Honeypot: people never see it, bots fill it. */}
                <input type="text" name="website" value={v.hp} onChange={set('hp')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
              </>
            )}
            <button type="submit" className="btn" disabled={submit.isLoading}>
              {submit.isLoading ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…</> : editing ? 'Save changes for review' : 'Submit banner for review'}
            </button>
            <div className={cn('msg', (errors.boxes || submit.error) && 'bad')} role={errors.boxes || submit.error ? 'alert' : undefined}>
              {errors.boxes || (submit.error && (submit.error.message || 'Could not send. Email sales@spotontop.com.')) || (pending ? 'You have changes waiting for review.' : '')}
            </div>
            <p className="note">No payment is taken on this page. After approval we send payment details by email. Nothing goes live until payment is received.</p>
          </form>

          <aside className="pv">
            <h2>Live preview</h2>
            <div className="note" style={{ margin: 0 }}>Edit once. These update together.</div>
            <div role="tablist" aria-label="Preview placement" className="tabs">
              {PREVIEW_TABS.map((tab) => (
                <button key={tab.id} type="button" role="tab" aria-selected={view === tab.id} className={cn(view === tab.id && 'on')} onClick={() => setView(tab.id)}>
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="stage" style={{ '--ac': v.accent, '--ac2': inkOn(v.accent) }}>
              <Preview view={view} brand={v.brand} pitch={v.pitch} logo={img.logo} image={img.image} placementLabel={placement.label} />
            </div>
            <p className="note">Preview only. Final look is checked by our team.</p>
          </aside>
        </div>
      )}
    </section>
  );
}
