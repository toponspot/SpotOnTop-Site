import { Link } from 'react-router-dom';
import { DEMO_NOTE, SITE } from '../../config/site';
import { FOOTER_LINKS, LEGAL_LINKS } from '../../config/navigation';
import { useGoToSection } from '../../hooks/useGoToSection';
import { useApiQuery } from '../../hooks/useApiQuery';
import { Container } from '../ui/Container';
import { SOCIAL_ICONS as ICONS } from '../ui/SocialIcons';
import '../../styles/footer.css';

/* Icons from the Fix Pack footer. Inline so they follow the text colour. */
const MAIL = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3.5 7l8.5 6 8.5-6" />
  </svg>
);
const LABELS = { linkedin: 'LinkedIn', facebook: 'Facebook', instagram: 'Instagram' };

/** A social row. Until the real profile URL is set in config/site.js it is shown the same way but is not a link (never a dead "#"). */
function Social({ network, url, who }) {
  const inner = (
    <>
      {ICONS[network]}
      <span>{LABELS[network]}</span>
    </>
  );
  return url ? (
    <a className="soc" href={url} target="_blank" rel="noopener noreferrer" aria-label={`${who} ${LABELS[network]}`}>
      {inner}
    </a>
  ) : (
    <span className="soc" aria-label={`${who} ${LABELS[network]}`}>
      {inner}
    </span>
  );
}

export function Footer() {
  const goToSection = useGoToSection();
  // The "demonstration figures" line shows only while DATA_MODE = demo (spec page 15).
  const demoMode = useApiQuery('homeStats', { range: 7 }).data?.mode !== 'live';
  const { social, emails } = SITE;
  return (
    <footer id="contact" className="sot-footer pb-[env(safe-area-inset-bottom,0px)]">
      <Container className="sot-f-inner">
        <div className="sot-f-grid">
          <div className="sot-f-brand">
            <Link className="sot-f-logo" to="/" aria-label="Spot On Top home">
              <img className="dk" src="/assets/logo-dark.png" alt="Spot On Top" height="34" />
              <img className="lt" src="/assets/logo-light.png" alt="" height="34" />
            </Link>
            <p>A billboard-style ad marketplace connecting brands with audiences across India and the USA.</p>
            <p className="sot-f-co">
              A product of <b>{SITE.company}</b>
              <br />
              {SITE.address}
              {(SITE.registration.gst || SITE.registration.cin) && (
                <>
                  <br />
                  {SITE.registration.gst && <>GST {SITE.registration.gst}</>}
                  {SITE.registration.gst && SITE.registration.cin && ' · '}
                  {SITE.registration.cin && <>CIN {SITE.registration.cin}</>}
                </>
              )}
            </p>
          </div>

          <nav className="sot-f-col" aria-label="Explore">
            <h4>Explore</h4>
            {FOOTER_LINKS.map((link) => (
              <Link key={link.to} to={link.to}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="sot-f-col">
            <h4>Contact</h4>
            {[emails.sales, emails.ceo].map((email) => (
              <a key={email} className="soc" href={`mailto:${email}`}>
                {MAIL}
                <span>{email}</span>
              </a>
            ))}
            <small>Sales enquiries: sales@. Partnerships and press: ceo@.</small>
          </div>

          <div className="sot-f-col">
            <h4>Follow Spot On Top</h4>
            {['linkedin', 'facebook', 'instagram'].map((network) => (
              <Social key={network} network={network} url={social.company[network]} who="Spot On Top" />
            ))}
          </div>

          <div className="sot-f-col">
            <h4>Founder</h4>
            {['linkedin', 'instagram', 'facebook'].map((network) => (
              <Social key={network} network={network} url={social.founder[network]} who="Founder" />
            ))}
          </div>
        </div>

        <div className="sot-f-bar">
          <span>© {SITE.year} Spot On Top · Be seen on top.</span>
          <span className="sot-f-legal">
            {LEGAL_LINKS.map((link) => (
              <Link key={link.to} to={link.to}>
                {link.label}
              </Link>
            ))}
          </span>
          <button type="button" className="sot-f-top" onClick={() => goToSection()}>
            Back to top
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </div>
        {demoMode && (
          <p className="sot-f-note">
            {DEMO_NOTE} See the <Link to="/disclaimer">Disclaimer</Link>.
          </p>
        )}
      </Container>
    </footer>
  );
}
