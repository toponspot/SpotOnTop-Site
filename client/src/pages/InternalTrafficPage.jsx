import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { isInternal, setInternal } from '../utils/analytics';
import { Container } from '../components/ui/Container';

/**
 * /internal-on and /internal-off (spec section 12, "team traffic"). Opening /internal-on marks THIS browser as team
 * traffic: its visits, views and clicks are still sent but never counted in any number. Share the address only with the team.
 */
export function InternalTrafficPage({ on }) {
  const [state, setState] = useState(isInternal());
  useEffect(() => {
    setInternal(on);
    setState(on);
    const meta = document.createElement('meta');
    meta.name = 'robots'; meta.content = 'noindex,nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [on]);
  return (
    <section className="bg-section-a pb-20 pt-32">
      <Container>
        <h1 className="text-3xl font-extrabold text-fg">{state ? 'Team traffic: this browser is excluded' : 'This browser is counted again'}</h1>
        <p className="mt-3 max-w-xl text-fg-muted">
          {state
            ? 'Your visits, banner views and clicks from this browser are not counted in any number on the site. Open /internal-off to undo.'
            : 'Team-traffic mark removed. Open /internal-on to exclude this browser again.'}
        </p>
        <Link to="/" className="mt-6 inline-block font-bold text-accent">← Home</Link>
      </Container>
    </section>
  );
}
