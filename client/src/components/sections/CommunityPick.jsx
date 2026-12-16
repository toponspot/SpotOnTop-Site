import { useEffect, useMemo, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usesDemoData } from '../../config/api.config';
import { useUI } from '../../context/UIContext';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useApiQuery } from '../../hooks/useApiQuery';
import { setQueryData } from '../../services/queryStore';
import { formatNumber } from '../../utils/currency';
import { readStorage, writeStorage } from '../../utils/storage';
import { isEmail } from '../../utils/validation';
import '../../styles/vote.css';
import { QueryState, Skeleton } from '../ui/AsyncState';
import { initialsFrom } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { TextField } from '../ui/Field';
import { Modal } from '../ui/Modal';
import { Section } from '../ui/Section';

const VOTE_KEY = 'sot:my-vote';

// Muted logo tiles (background, initials), picked from the brand id so a brand keeps its colour week to week. No purple.
const LOGO_TONES = [
  ['#6B5530', '#F6DFA6'], ['#7A3A2C', '#F7C2B3'], ['#2C5A78', '#B9DDF5'], ['#7A2E4E', '#F5BBD3'],
  ['#2E6B4A', '#BDEBD0'], ['#2D6A6A', '#BCE8E6'], ['#7A4A2C', '#F3CBA9'], ['#4E6B2C', '#D6EDB4'],
  ['#7A2E34', '#F5B8BD'], ['#6B6230', '#F0E4A6'],
];
const logoTone = (id) => LOGO_TONES[[...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % LOGO_TONES.length];

function VoteButton({ brand, mine, voted, onVote }) {
  if (mine) {
    return <button type="button" className="vb-btn mine" disabled><Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />Your vote</button>;
  }
  return (
    <button type="button" className="vb-btn" disabled={voted} aria-label={`Vote for ${brand.name}`} onClick={(event) => { event.stopPropagation(); onVote(brand); }}>
      Vote
    </button>
  );
}

/** One brand card: rank, logo initials, name + hook + tags, vote count with share bar, Vote button. */
function Row({ brand, rank, total, mine, voted, onVote }) {
  const [bg, fg] = logoTone(brand.id);
  const share = total > 0 ? Math.round((brand.votes / total) * 100) : 0;
  const leading = rank === 1 && brand.votes > 0;
  const tags = [brand.category, brand.city].filter(Boolean);
  return (
    <li className={`vb-card${leading ? ' lead' : ''}`}>
      <span className="vb-rk">{rank}</span>
      <span className="vb-logo" style={{ background: bg, color: fg }} aria-hidden="true">{initialsFrom(brand.name)}</span>
      <div className="vb-info">
        <p className="vb-name">{brand.name}{leading && <span className="vb-lead">Leading</span>}</p>
        {brand.hook && <p className="vb-hook" title={brand.hook}>{brand.hook}</p>}
        {tags.length > 0 && <div className="vb-tags">{tags.map((t) => <span key={t}>{t}</span>)}</div>}
      </div>
      <div className="vb-votes">
        <div className="vb-meter">
          <div className="vb-count"><span><b>{formatNumber(brand.votes)}</b>{brand.votes === 1 ? 'vote' : 'votes'}</span><span className="pc">{share}%</span></div>
          <div className="vb-track" role="img" aria-label={`${share}% of votes`}><span className="vb-fill" style={{ width: `${share}%` }} /></div>
        </div>
        <VoteButton brand={brand} mine={mine} voted={voted} onVote={onVote} />
      </div>
    </li>
  );
}

/** Two steps: email + consent → we send a 6-digit code → the code casts the vote. One vote per person per week. */
function VoteModal({ brand, demo, onClose, onVoted }) {
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const sendCode = useApiMutation('sendVoteCode');
  const cast = useApiMutation('castVote');

  const send = async () => {
    if (!consent || !isEmail(email)) return setMessage('Enter a valid email and tick the box.');
    setMessage('');
    try {
      await sendCode.mutate({ email: email.trim() });
      setStep('code');
      setMessage(demo ? 'Demo: type any 6 digits.' : 'Code sent. Check your email (and spam).');
    } catch (error) {
      setMessage(error.message);
    }
  };
  const submit = async () => {
    if (!/^\d{6}$/.test(code)) return setMessage('Enter the 6-digit code.');
    setMessage('');
    try {
      const result = await cast.mutate({ email: email.trim(), code, brand_id: brand.id, consent: true });
      onVoted(result);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <Modal open onClose={onClose} title="Confirm your vote" description={`You are voting for ${brand.name}`}>
      {step === 'email' ? (
        <div className="space-y-4">
          <TextField id="vote-email" type="email" label="Your email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="flex items-start gap-3 text-[13px] text-fg-muted">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[#FFC72C]" />
            <span>I agree to the <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-accent underline">Privacy Policy</a> and the vote rules.</span>
          </label>
          <Button onClick={send} disabled={sendCode.isLoading} className="w-full">
            {sendCode.isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : 'Send code'}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <TextField id="vote-code" inputMode="numeric" maxLength={6} label="6-digit code" placeholder="000000" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          <Button onClick={submit} disabled={cast.isLoading} className="w-full">
            {cast.isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : 'Cast vote'}
          </Button>
        </div>
      )}
      <p role="status" className="mt-4 min-h-[1.25rem] text-sm font-semibold text-accent">{message}</p>
    </Modal>
  );
}

function VoteBoard({ board, demo }) {
  if (!board.brands.length) {
    return (
      <div className="rounded-lg border border-dashed border-line-strong px-6 py-14 text-center">
        <p className="text-lg font-bold text-fg">The first voting week is being set up.</p>
        <p className="mt-2 text-sm text-fg-muted">Join the waitlist and we will tell you the moment voting opens.</p>
        <Link to="/join" className="mt-5 inline-block text-sm font-bold text-accent underline underline-offset-4">Join the waitlist →</Link>
      </div>
    );
  }
  return <VoteBoardContent board={board} demo={demo} />;
}

/** Closing time as "Sunday 23:59 IST" for the rules line. */
// The week ends at Monday 00:00 IST, shown as "Sunday 23:59 IST" (decided 14 Dec 2026).
const closesLabel = (iso) => {
  const d = new Date(new Date(iso).getTime() - 60e3);
  if (Number.isNaN(d.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
  const get = (t) => parts.find((x) => x.type === t)?.value ?? '';
  return `${get('weekday')} ${get('hour')}:${get('minute')} IST`;
};

function VoteBoardContent({ board, demo }) {
  const { showToast } = useUI();
  const [target, setTarget] = useState(null);
  // "Your vote" appears only after the visitor votes; remembered for the current week.
  const [mine, setMine] = useState(() => {
    const saved = readStorage(VOTE_KEY, null);
    return saved?.cycle === board.cycle ? saved.brandId : null;
  });
  const ranked = useMemo(() => board.brands, [board.brands]);
  const voted = Boolean(mine);

  const onVoted = (result) => {
    setMine(result.yourVote);
    writeStorage(VOTE_KEY, { cycle: board.cycle, brandId: result.yourVote });
    setQueryData('voteBoard', {}, (current) => ({ ...current, brands: result.brands, totalVotes: result.brands.reduce((n, b) => n + b.votes, 0) }));
    setTarget(null);
    showToast('Vote counted. Thank you!');
  };

  const total = board.totalVotes ?? ranked.reduce((n, b) => n + b.votes, 0);
  const myBrand = ranked.find((b) => b.id === mine);

  return (
    <>
      <ol className="vb-grid" aria-label="This week’s brands">
        {ranked.map((brand, index) => (
          <Row key={brand.id} brand={brand} rank={index + 1} total={total} mine={mine === brand.id} voted={voted} onVote={setTarget} />
        ))}
      </ol>
      <div className="vb-foot">
        <p className="m-0">
          {myBrand ? <>You voted for <b>{myBrand.name}</b> this week. You can vote again next week.</> : <>Pick one brand and confirm with the code we email you.</>}
          {demo && ` · ${board.badge || 'Sample data · demo'}`}
        </p>
        <a href="#past-winners">See past winners →</a>
      </div>
      {target && <VoteModal brand={target} demo={usesDemoData('sendVoteCode')} onClose={() => setTarget(null)} onVoted={onVoted} />}
    </>
  );
}

/** "4d 08h 12m" until the vote closes; ticks once a minute. */
function useTimeLeft(iso) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60e3);
    return () => clearInterval(id);
  }, []);
  const ms = new Date(iso).getTime() - now;
  if (Number.isNaN(ms)) return '';
  if (ms <= 0) return 'Closed';
  const m = Math.floor(ms / 60e3);
  const pad = (n) => String(n).padStart(2, '0');
  return `${Math.floor(m / 1440)}d ${pad(Math.floor((m % 1440) / 60))}h ${pad(m % 60)}m`;
}

/** Time left · total votes · brands, beside the heading. */
function VoteStats({ board }) {
  const left = useTimeLeft(board.closesAt);
  const total = board.totalVotes ?? board.brands.reduce((n, b) => n + b.votes, 0);
  return (
    <dl className="vb-stats m-0">
      {left && <div className="vb-stat hl"><dt className="k">Time left</dt><dd className="v m-0">{left}</dd></div>}
      <div className="vb-stat"><dt className="k">Total votes</dt><dd className="v m-0">{formatNumber(total)}</dd></div>
      <div className="vb-stat"><dt className="k">Brands</dt><dd className="v m-0">{board.brands.length}</dd></div>
    </dl>
  );
}

export function CommunityPick() {
  // GET /api/vote/brands → { cycle, closesAt, totalVotes, brands[] }
  const boardQuery = useApiQuery('voteBoard');
  const demo = boardQuery.data?.mode === 'demo';
  return (
    <Section id="community-pick" tone={900} aria-labelledby="community-title">
      <div className="sot-vote">
        <div className="vb-head">
          <div>
            <p className="eyebrow">THIS WEEK’S VOTE</p>
            <h2 id="community-title">Vote for the brand you want to see more</h2>
            <p className="vb-rules">
              One vote per person per week · confirmed with an email code
              {boardQuery.data?.closesAt && closesLabel(boardQuery.data.closesAt) && <> · <b>closes {closesLabel(boardQuery.data.closesAt)}</b></>}
            </p>
          </div>
          {boardQuery.data?.brands?.length > 0 && <VoteStats board={boardQuery.data} />}
        </div>
        <QueryState
          query={boardQuery}
          errorTitle="Couldn’t load the community vote."
          skeleton={
            <div>
              <div className="mt-7 grid gap-4 2xl:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>
            </div>
          }
        >
          {(board) => <VoteBoard board={board} demo={demo} />}
        </QueryState>
      </div>
    </Section>
  );
}
