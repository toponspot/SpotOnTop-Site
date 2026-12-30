import { Link } from 'react-router-dom';
import { useUI } from '../../../context/UIContext';
import { Container } from '../../ui/Container';

/** Red band: white button, outlined second button (spec page 14). Also used as the closing band on the other pages. */
export function FinalCta({ id = 'get-started', title = 'Make your next move visible.', note, secondary = { to: '/contact', label: 'Talk to us' } }) {
  const { openBooking } = useUI();
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-brand py-12 text-on-brand sm:py-14">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id={`${id}-title`} className="text-[32px] font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-[44px]">{title}</h2>
            {note && <p className="mt-2 text-base font-semibold">{note}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => openBooking()} className="h-12 rounded-lg bg-on-brand px-6 font-extrabold text-brand hover:bg-on-brand/90">Book a spot</button>
            {secondary && <Link to={secondary.to} className="inline-flex h-12 items-center rounded-lg border-2 border-on-brand px-6 font-extrabold text-on-brand hover:bg-brand-press">{secondary.label}</Link>}
          </div>
        </div>
      </Container>
    </section>
  );
}
