import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CommunityPick } from '../components/sections/CommunityPick';
import { FinalCta } from '../components/sections/home/FinalCta';
import { Block, Card, FaqList, PageHero, PendingFaq, TextLines, usePageMeta } from '../components/page/PageParts';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/Field';
import { Placeholder } from '../components/ui/Fill';
import { fillText } from '../content/fill';
import { useApiMutation } from '../hooks/useApiMutation';
import { getTracking } from '../utils/tracking';

/**
 * "Coming soon — add your email": the waitlist (SOT-W). Laid out as the wireframe's single row (field + Notify me).
 * The backend requires a name and consent for every waitlist entry, so both stay (name in the same row, consent as one small line).
 */
function NotifyMe() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState('');
  const [error, setError] = useState('');
  const { mutate, isLoading } = useApiMutation('joinWaitlist');
  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('Please enter your name and a valid email.');
    if (!consent) return setError('Please tick the box to continue.');
    setError('');
    try {
      const r = await mutate({ name: name.trim(), email: email.trim(), role: 'Community', consent: true, ...getTracking() });
      setDone(r?.ref || 'SOT-W');
    } catch (err) { setError(err.message); }
  };
  if (done) return <p role="status" className="mt-5 font-bold text-fg">Thank you. You are on the list ({done}). We will tell you first.</p>;
  return (
    <form onSubmit={submit} noValidate className="mt-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <TextField id="cn-name" aria-label="Your name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="sm:w-1/3" />
        <TextField id="cn-email" aria-label="Your email" type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="flex-1" />
        <Button type="submit" size="md" className="h-12 shrink-0" disabled={isLoading}>Notify me</Button>
      </div>
      <label className="mt-3 flex items-start gap-2 text-xs text-fg-subtle">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#FFC72C]" />
        <span>I agree to the <Link to="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.</span>
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-coral-ink">{error}</p>}
    </form>
  );
}

/** /connect: built exactly from the spec wireframe (page 22, blocks 1–10). */
export function ConnectPage() {
  usePageMeta('Connect', 'The Spot On Top community: vote each week for the brand you want to see more.');
  const faq = fillText('F046');
  const benefits = ['F039', 'F040', 'F041'];
  return (
    <>
      {/* 1 · Hero */}
      <PageHero kicker="Connect" title="Where brands meet their audience." introFill="F033" introSlot="One line on what Connect is" />

      {/* 2 · This week's vote: brands, votes, Vote buttons, rules line */}
      <CommunityPick />

      {/* 3 · Past winners: last four weeks */}
      <Block id="past-winners" kicker="Past winners" tone="b">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((w) => <Placeholder key={w} id="F037" label={`Week ${w}`} note="winner brand · votes" />)}
        </div>
      </Block>

      {/* 4 · The community */}
      <Block id="community" kicker="The community" tone="a">
        <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
          <Card className="flex flex-col items-center justify-center text-center">
            <p className="text-3xl font-extrabold text-fg">— members</p>
            <p className="mt-1 text-xs text-fg-subtle">count shown only when real</p>
          </Card>
          <div className="grid gap-3 sm:grid-cols-3">{[1, 2, 3].map((m) => <Placeholder key={m} id="F038" label="Member" note="only with consent" />)}</div>
        </div>
      </Block>

      {/* 5 · Why join */}
      <Block id="why-join" kicker="Why join" tone="b">
        <div className="grid gap-3 md:grid-cols-3">
          {benefits.map((id, i) => (
            fillText(id)
              ? (
                <Card key={id}>
                  {/* A benefit is { title, text } or one plain line. */}
                  {typeof fillText(id) === 'object'
                    ? <><p className="text-xl font-extrabold text-fg">{fillText(id).title}</p><p className="mt-3 text-sm leading-relaxed text-fg-muted">{fillText(id).text}</p></>
                    : <p className="text-fg">{fillText(id)}</p>}
                </Card>
              )
              : <Placeholder key={id} id={id} label={`Benefit ${i + 1}`} note="1–2 lines [FILL]" />
          ))}
        </div>
      </Block>

      {/* 6 · Join */}
      <Block id="join" tone="a">
        <div className="rounded-lg border border-gold/70 bg-ink-800 p-5 sm:p-7">
          <h2 className="text-2xl font-extrabold text-fg sm:text-3xl">Join the community</h2>
          <p className="mt-2 text-fg-muted">
            {fillText('F042') ? `Phase 2: ${fillText('F042')}` : fillText('F043') || <>Phase 2: price <span className="text-accent">[FILL]</span> · until then “Coming soon — add your email”</>}
          </p>
          <NotifyMe />
        </div>
      </Block>

      {/* 7 · Chat (phase 2): greyed out */}
      <Block id="chat" kicker="Chat (phase 2)" tone="b">
        <div className="sot-slot flex min-h-[140px] flex-col items-center justify-center rounded-lg border-2 border-dashed border-gold/40 text-center opacity-70" aria-disabled="true">
          <span className="caps mb-3 inline-flex items-center gap-2 rounded-full border border-gold/60 bg-gold/10 px-4 py-1.5 text-[11px] font-extrabold text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />Coming soon
          </span>
          <p className="caps text-[11px] font-extrabold text-accent/80">Chat box</p>
          <p className="mt-1 text-xs text-fg-subtle">members only · email digest · moderation</p>
        </div>
      </Block>

      {/* 8 · Community rules */}
      <Block id="rules" kicker="Community rules" tone="a">
        {Array.isArray(fillText('F045'))
          ? <ol className="max-w-3xl list-decimal space-y-2 pl-5 leading-relaxed text-fg-muted marker:font-extrabold marker:text-accent">{fillText('F045').map((rule) => <li key={rule} className="pl-1">{rule}</li>)}</ol>
          : fillText('F045') ? <p className="max-w-3xl whitespace-pre-line text-fg-muted">{fillText('F045')}</p> : <TextLines count={4} label="Community rules: to be supplied (F045)" />}
      </Block>

      {/* 9 · Community FAQ */}
      <Block id="community-faq" kicker="Community FAQ" tone="b">
        {Array.isArray(faq) ? <FaqList items={faq} idPrefix="community-faq" /> : <PendingFaq count={3} />}
      </Block>

      {/* 10 · Closing */}
      <FinalCta id="vote-cta" title="Want your brand in the vote?" secondary={null} />
    </>
  );
}
