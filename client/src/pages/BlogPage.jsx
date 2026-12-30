import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { FinalCta } from '../components/sections/home/FinalCta';
import { Block, PageHero, TextLines, usePageMeta } from '../components/page/PageParts';
import { Avatar } from '../components/ui/Avatar';
import { Container } from '../components/ui/Container';
import { Placeholder } from '../components/ui/Fill';
import { BLOG_POSTS, SHOW_EMPTY_SLOTS } from '../content/pageContent';
import { fillText } from '../content/fill';
import { cn } from '../utils/cn';
import sharedAudienceImg from '../assets/images/blog/shared-audience.svg';
import sharedAudienceDark from '../assets/images/blog/shared-audience-dark.svg';
import bannerNumbersImg from '../assets/images/blog/banner-numbers.svg';
import bannerNumbersDark from '../assets/images/blog/banner-numbers-dark.svg';
import whyWeBuiltImg from '../assets/images/blog/why-we-built.svg';
import whyWeBuiltDark from '../assets/images/blog/why-we-built-dark.svg';

const PER_PAGE = 9;
const CTA_TITLE = 'Want your brand on Spot On Top?';

/** One illustration per post, in a light and a dark version (1120×360, drawn so the wide crops on cards and the post page still read). */
const POST_IMAGES = {
  'how-a-shared-audience-helps-small-brands': { src: sharedAudienceImg, dark: sharedAudienceDark, alt: 'Different business audiences flowing towards one website with banner spots' },
  'how-to-read-your-banner-numbers': { src: bannerNumbersImg, dark: bannerNumbersDark, alt: 'A banner with its views, clicks and click rate shown beside it' },
  'why-we-built-spot-on-top': { src: whyWeBuiltImg, dark: whyWeBuiltDark, alt: 'Many unseen banners; a spotlight falls on one banner with a report card beside it' },
};

/** Post image, or the wireframe's dashed box when a post has none yet. */
function PostImage({ post, className, label, note, decorative = false }) {
  const img = POST_IMAGES[post.slug];
  if (!img) return <Placeholder label={label} note={note} compact={note === ''} className={className} />;
  return ['light', 'dark'].map((theme) => (
    <img key={theme} src={theme === 'dark' ? img.dark : img.src} alt={decorative ? '' : img.alt} width={1120} height={360} loading="lazy" decoding="async" className={cn(`on-${theme} w-full rounded-lg border border-line object-cover`, className)} />
  ));
}

const formatPostDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
/** About 200 words a minute, at least 1. */
const readMinutes = (post) => Math.max(1, Math.round(String(fillText(post.fill) || '').split(/\s+/).filter(Boolean).length / 200));

/** First 220 characters of the post, without its short heading lines (a heading is a paragraph with no full stop). */
const excerptText = (body) => String(body).split(/\n\s*\n/).filter((p) => /[.!?]$/.test(p.trim())).join(' ').slice(0, 220);

/** Post text if written, else the wireframe's grey lines. */
const Excerpt = ({ post, lines, className }) => {
  const body = fillText(post.fill);
  return body
    ? <p className={cn('line-clamp-3 text-sm leading-relaxed text-fg', className)}>{excerptText(body)}</p>
    : <TextLines count={lines} className={className} label="Post text coming soon" />;
};

/** Grid card (wireframe block 4): dashed 16:9 image, post title, two lines. */
function PostCard({ post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group flex flex-col rounded-lg border border-line bg-ink-800 p-4 transition-colors hover:border-brand/70">
      <PostImage post={post} label="Image 16:9" note="" className="aspect-[4/1]" decorative />
      {post.category && <p className="mt-4 text-xs font-bold text-accent">{post.category}</p>}
      <h3 className="mt-1.5 text-base font-extrabold leading-snug text-fg group-hover:text-accent">{post.title}</h3>
      <Excerpt post={post} lines={2} className="mt-3" />
    </Link>
  );
}

/** /blog: built exactly from the spec wireframe (page 24, blocks 1–5 and 7). */
export function BlogPage() {
  usePageMeta('Blog', 'Notes on being seen: how shared audiences, banner numbers and live proof work.');
  const chips = fillText('F066') || [];
  const [filter, setFilter] = useState('');
  const posts = BLOG_POSTS.filter((p) => !filter || p.category === filter);
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(posts.length / PER_PAGE));
  const shown = posts.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const featured = BLOG_POSTS[0];
  return (
    <>
      {/* 1 · Hero */}
      <PageHero kicker="Blog" titleFill="F064" introFill="F064_INTRO" introSlot="One line" />

      {/* 2 · Featured post: image left; Featured, title, lines, meta right */}
      <Block tone="a">
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] md:gap-8">
          <Link to={`/blog/${featured.slug}`} tabIndex={-1} aria-hidden="true"><PostImage post={featured} label="Featured image" note="16:9" className="aspect-[10/3]" decorative /></Link>
          <div>
            <p className="caps text-[11px] font-extrabold text-accent sm:text-xs">Featured</p>
            <h2 className="mt-3 text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em] text-fg sm:text-[32px]">
              <Link to={`/blog/${featured.slug}`} className="hover:text-accent">{featured.title}</Link>
            </h2>
            <Excerpt post={featured} lines={3} className="mt-5" />
            <p className="mt-4 text-xs text-fg-subtle">
              {featured.date ? <time dateTime={featured.date}>{formatPostDate(featured.date)}</time> : 'Date'} · {readMinutes(featured)} min read · <span className="font-bold text-accent">{featured.category}</span>
            </p>
          </div>
        </div>
      </Block>

      {/* 3 · Filters: category chips */}
      <Block tone="b" className="!py-8">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {['', ...chips].map((c) => (
            <button key={c || 'all'} type="button" onClick={() => { setFilter(c); setPage(1); }} aria-pressed={filter === c}
              className={cn('h-9 rounded-full border px-4 text-sm font-semibold', filter === c ? 'border-brand bg-brand text-on-brand' : 'border-line-strong bg-ink-800 text-fg-muted hover:text-fg')}>
              {c || 'All'}
            </button>
          ))}
        </div>
      </Block>

      {/* 4 · Posts: grid of cards, 9 per page */}
      <Block tone="a">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p) => <PostCard key={p.slug} post={p} />)}</div>
        {!shown.length && <p className="text-fg-muted">No posts in this category yet.</p>}
      </Block>

      {/* 5 · Pagination */}
      <Block tone="b" className="!py-8">
        <nav aria-label="Pages" className="flex flex-col items-center gap-3">
          {pages > 1 && (
            <div className="flex gap-2">
              {Array.from({ length: pages }, (_, i) => (
                <button key={i} type="button" onClick={() => setPage(i + 1)} aria-current={page === i + 1 ? 'page' : undefined}
                  className={cn('h-9 w-9 rounded border text-sm font-bold tabular', page === i + 1 ? 'border-brand text-accent' : 'border-line text-fg-muted hover:text-fg')}>{i + 1}</button>
              ))}
            </div>
          )}
          <p className="text-sm text-fg-muted">Page {page} of {pages} · {PER_PAGE} posts per page</p>
        </nav>
      </Block>

      {/* 7 · Closing */}
      <FinalCta id="blog-cta" title={CTA_TITLE} secondary={null} />
    </>
  );
}

/** /blog/:slug: the post page template (wireframe block 6): hero image, "Title · date · author", body; author box and related posts on the right; CTA. */
export function BlogPostPage() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  usePageMeta(post?.title, post ? `${post.title}. From the Spot On Top blog.` : undefined);
  if (!post) return <Navigate to="/blog" replace />;
  const body = fillText(post.fill);
  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  return (
    <>
      <article className="bg-section-a pb-16 pt-28 sm:pt-32 lg:pt-40">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-10">
            <div className="min-w-0">
              <PostImage post={post} label="Hero image" note="1200×630" className="aspect-[16/5]" />
              <h1 className="mt-6 text-[30px] font-extrabold leading-[1.1] tracking-[-0.03em] text-fg sm:text-[38px]">{post.title}</h1>
              {post.date && post.author
                ? <p className="mt-2 text-sm text-fg-subtle"><time dateTime={post.date}>{formatPostDate(post.date)}</time> · {post.author}, Founder · {readMinutes(post)} min read</p>
                : SHOW_EMPTY_SLOTS && <p className="mt-2 text-sm text-fg-subtle">Date <span className="text-accent">[FILL]</span> · Author <span className="text-accent">[FILL]</span></p>}
              {body ? (
                <div className="mt-6 text-[17px] leading-relaxed text-fg">
                  {/* Paragraphs are split by a blank line; a short line with no full stop is a section heading. */}
                  {String(body).split(/\n\s*\n/).map((para, i) => (
                    /[.!?]$/.test(para.trim())
                      ? <p key={i} className="mt-4 whitespace-pre-line first:mt-0">{para}</p>
                      : <h2 key={i} className="mt-8 text-xl font-extrabold tracking-[-0.02em] text-fg first:mt-0">{para}</h2>
                  ))}
                </div>
              ) : (
                <div className="mt-6">
                  <TextLines count={6} label="Post text coming soon" />
                  <div className="mt-7 h-4 w-40 rounded-full bg-fg/25" aria-hidden="true" />
                  <TextLines count={5} className="mt-4" label="Post text coming soon" />
                </div>
              )}
            </div>
            <aside className="flex min-w-0 flex-col gap-4" aria-label="About this post">
              {post.author ? (
                <div className="flex items-center gap-4 rounded-lg border border-line bg-ink-800 p-5">
                  {/* No author photo yet (F006/F071): initials until it arrives. */}
                  <Avatar initials={post.author.split(' ').map((w) => w[0]).join('').slice(0, 2)} tone="gold" />
                  <div className="min-w-0">
                    <p className="caps text-[11px] font-extrabold text-accent">Written by</p>
                    <p className="mt-1 font-extrabold text-fg">{post.author}, Founder</p>
                    <p className="text-sm text-fg-muted">Spot On Top</p>
                  </div>
                </div>
              ) : <Placeholder id="F071" label="Author box" note="photo · name · 1 line" className="min-h-[120px]" />}
              <div className="rounded-lg border border-line bg-ink-800 p-5">
                <p className="caps text-[11px] font-extrabold text-accent">Related posts</p>
                <ul className="mt-3 grid gap-3">
                  {related.map((p) => (
                    <li key={p.slug}><Link to={`/blog/${p.slug}`} className="block rounded-md border border-line bg-ink-900 px-4 py-3 font-bold text-fg hover:border-brand/70 hover:text-accent">{p.title}</Link></li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </Container>
      </article>
      <FinalCta id="post-cta" title={CTA_TITLE} secondary={null} />
    </>
  );
}
