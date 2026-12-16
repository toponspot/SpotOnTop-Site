import { Link } from 'react-router-dom';
import { useUI } from '../../../context/UIContext';
import { Container } from '../../ui/Container';

/** Yellow band with two buttons (spec page 14). Also used as the closing band on the other pages. */
export function FinalCta({ id = 'get-started', title = 'Make your next move visible.', note, secondary = { to: '/contact', label: 'Talk to us' } }) {
  const { openBooking } = useUI();
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-gradient-to-br from-gold-hover to-gold-deep py-12 text-navy sm:py-14">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id={`${id}-title`} className="text-[32px] font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-[44px]">{title}</h2>
            {note && <p className="mt-2 text-base font-semibold">{note}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => openBooking()} className="h-12 rounded-lg bg-[#262624] px-6 font-extrabold text-gold hover:bg-black">Book a spot</button>
            {secondary && <Link to={secondary.to} className="inline-flex h-12 items-center rounded-lg border-2 border-[#262624] px-6 font-extrabold text-[#262624] hover:bg-[#262624]/10">{secondary.label}</Link>}
          </div>
        </div>
      </Container>
    </section>
  );
}
