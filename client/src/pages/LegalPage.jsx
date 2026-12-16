import { Fragment, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LEGAL } from '../content/legal';
import { LEGAL_DRAFT, SITE } from '../config/site';
import { Container } from '../components/ui/Container';

/** Inline markup used in content/legal.js: **bold** and [text](/path or https://…). */
function Inline({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
  return parts.map((part, index) => {
    const bold = /^\*\*(.+)\*\*$/.exec(part);
    if (bold) return <b key={index} className="font-bold text-fg">{bold[1]}</b>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      return link[2].startsWith('/') ? (
        <Link key={index} to={link[2]} className="text-accent underline underline-offset-2">{link[1]}</Link>
      ) : (
        <a key={index} href={link[2]} className="text-accent underline underline-offset-2">{link[1]}</a>
      );
    }
    // Grievance officer: filled from src/config/site.js; until then the draft placeholder stays visible.
    const filled = SITE.grievanceOfficer ? part.replace('[name to be added]', SITE.grievanceOfficer) : part;
    return <Fragment key={index}>{filled}</Fragment>;
  });
}

const anchor = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** /terms, /privacy, /disclaimer: one real page each, same layout and footer as the rest of the site. */
export function LegalPage({ doc }) {
  const page = LEGAL[doc];
  useEffect(() => {
    document.title = `${page.title} · Spot On Top`;
    window.scrollTo(0, 0);
    return () => {
      document.title = 'Spot On Top — Be seen on top';
    };
  }, [page.title]);

  return (
    <article className="bg-section-a pb-20 pt-28 sm:pt-32 lg:pb-28 lg:pt-40">
      <Container>
        <div className="mx-auto max-w-[46rem]">
          <p className="caps text-[11px] font-extrabold text-accent sm:text-xs">Legal</p>
          <h1 className="mt-3 text-[36px] font-extrabold leading-[1.08] tracking-[-0.035em] text-fg sm:text-[48px]">{page.title}</h1>
          <p className="mt-3 text-[13px] text-fg-muted">
            Last updated: {SITE.legalUpdated} · Version {SITE.legalVersion}
            {LEGAL_DRAFT && ' · Draft for legal review before publishing'}
          </p>
          {/* Jump links to each heading (spec section 7, legal pages). */}
          <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
            {page.blocks.filter((b) => b.h).map((b) => (
              <a key={b.h} href={`#${anchor(b.h)}`} className="text-accent underline-offset-2 hover:underline"
                onClick={(e) => { e.preventDefault(); document.getElementById(anchor(b.h))?.scrollIntoView({ behavior: 'smooth' }); }}>{b.h}</a>
            ))}
          </nav>
          {page.demoNotice && (
            <p className="mt-6 rounded-lg border border-gold/70 px-4 py-3 text-sm leading-relaxed text-fg-muted">
              <b className="font-bold text-fg">Demo data notice:</b> numbers on this Site marked “Sample data · demo” are not real
              results. The brands shown are illustrative examples.
            </p>
          )}
          <div className="mt-8">
            {page.blocks.map((block, index) => {
              if (block.h) return <h2 key={index} id={anchor(block.h)} className="mb-3 mt-9 scroll-mt-28 text-xl font-extrabold tracking-[-0.01em] text-fg">{block.h}</h2>;
              if (block.ul)
                return (
                  <ul key={index} className="my-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-fg-muted marker:text-accent">
                    {block.ul.map((item, i) => <li key={i}><Inline text={item} /></li>)}
                  </ul>
                );
              return <p key={index} className="my-3 text-[15px] leading-relaxed text-fg-muted"><Inline text={block.p} /></p>;
            })}
          </div>
        </div>
      </Container>
    </article>
  );
}
