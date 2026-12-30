# CLAUDE.md — Spot On Top project context

Read this file fully before touching any code. It explains what the project is, how it is built,
the rules I must follow, and the current state. The owner should not have to re-explain any of it.

## 0. Folder layout (15 Dec 2026)

- `client/`: the website (React + Vite). Every `src/...` path in this file means `client/src/...`.
- `server/`: the API server (was `backend/`). Every `server/...` path is this folder.
- `scripts/`: `setup.mjs`, `start-all.mjs`. Root `package.json` forwards `dev`, `build`, `preview`, `mock-api`, `server`,
  `seed:demo`, `test:server` to the right folder, so commands below still run from the top folder.
- Spec PDFs, visuals and marketing posters live in `SpotOnTop-extras/` next to the project (not used by the code).

## 1. What this project is

**Spot On Top** is a single-page marketing + demo site for a billboard-style advertising marketplace
connecting brands with audiences in **India and the USA**. Brands can browse banner slots, watch
live-traffic numbers, build a price quote, edit a brand profile, vote in a community pick, and join a waitlist.

- Repo: https://github.com/NavinSingh1/Spot-On-Top-Site
- It is a **demo/prototype**: all data is placeholder and clearly labelled "Sample data · demo".
- Client/agency: handover prepared by **Orator Hype Private Limited**. Questions about design intent go to Aryan (Orator Hype).
- Footer line on outward pages: "Prepared by Orator Hype Private Limited".

## 2. Stack and commands

React 18.3.1 · Vite 5.4.11 · Tailwind CSS 3.4.17 · lucide-react 0.468.0 · react-router-dom ·
`@fontsource/plus-jakarta-sans` 5.1.0. All dependencies are pinned to exact versions. No data-fetching,
animation or state library; do not add one without being asked.

```bash
npm install
npm run dev        # http://localhost:5173 — demo data
npm run build      # must pass before any work is considered done
npm run preview    # serve the production build
npm run mock-api   # local REST mock on :8787 (FAIL=faqs,pricing makes endpoints return 500)
```

There is no lint or unit-test script. Verification is: build passes + look at it in a browser (see section 10).

## 3. Rules of engagement (defaults unless the owner says otherwise)

1. **UI work does not touch data or logic.** Do not change `src/demo-data/*`, `src/services/*`, `src/utils/*`,
   `src/hooks/*`, `src/config/*`, API endpoints, business logic, state flow, routing, or form submission logic
   when the task is visual. If a data/logic change seems necessary, do not make it; explain it in the final report.
2. **Never copy numbers/prices/names from design mockups into the site** (prices come from `src/config/pricing.json`). Mockups show different sample values
   (63 visitors, ₹40,000, ₹5,35,248…). The site shows whatever `demo-data` or the API returns.
3. **Preserve functionality.** Restyling must keep handlers, props, state and a11y attributes intact.
4. **Keep architecture.** Reuse existing components; no new dependencies, no renames, no unrelated edits.
5. **Do not claim something was tested if it was not.** Say what was and was not run.
6. Output language and tone for the owner: plain, direct, no jargon dumps.
7. When asked for a finished project, deliver a **zip without `node_modules`, `dist`, `.git`** that works after
   `npm install && npm run dev`, and a short report listing changed files.

## 4. Page structure

One route (`/`) renders `src/pages/HomePage.jsx`, sections in this order (id → component):

| id | Component | Tone (bg) | Notes |
| --- | --- | --- | --- |
| `top` | `sections/Hero.jsx` | `ink-950` | Live card with globe, show-me chooser (USA/India) |
| `how-it-works` | `sections/how-it-works/HowItWorks.jsx` + `StepPanels.jsx` | 900 | Auto-advancing 4-step story |
| `spots` | `sections/featured/Featured.jsx` + `Creatives.jsx` | 850 | Rotating sponsored banners, spot of the week, Typical vs On Spot On |
| `live-traffic` | `sections/LiveTraffic.jsx` | 900 | KPI cards, globe card + cities panel (tabs), full-width 24h chart |
| `banner-board` | `sections/BannerBoard.jsx` | 800 | Slot inventory + inspector, "Build my quote" |
| `brands` | `sections/BrandDirectory.jsx` | 900 | Filter / search / sort, inline contact reveal |
| `banner-panel` | `sections/brand-panel/BrandPanel.jsx` + `Previews.jsx` | 800 | Edit once, update everywhere |
| `community-pick` | `sections/CommunityPick.jsx` | 900 | Optimistic voting, FLIP reorder |
| `pricing` | `sections/Pricing.jsx` | 800 | 3 product cards, currency aware |
| `quote-builder` | `sections/QuoteBuilder.jsx` | 900 | 4-step estimate, `QuoteRequestModal` |
| `faq` | `sections/Faq.jsx` | 800 | Accordion |
| `join` | `sections/JoinWaitlist.jsx` | yellow band | Waitlist form |

Hero, How it works and Join are in the main bundle; the others are `React.lazy` + `ui/LazySection.jsx`
(fetched shortly before scrolling into view). Layout shell: `layout/Navbar.jsx`, `layout/Footer.jsx`,
`layout/ScrollManager.jsx`. Section deep links go through `utils/scroll.js` (`pathForSection`) and `hooks/useGoToSection.js`.

Modals: `modals/ContactModal.jsx` (opened from featured banners via `UIContext.openContact`),
`modals/QuoteRequestModal.jsx`. Brand directory cards reveal contact **inline**, not in a modal.

## 5. Data flow (do not bypass)

```
component → useApiQuery('name') / useApiMutation('name')
          → services/api.js callApi()
              ├─ demo → services/demo/demoApi.js → demo-data/*   (default)
              └─ live → services/apiClient.js (fetch) → services/adapters.js (reshape)
```

- Components never import data files directly; they name an endpoint.
- Single config file: `src/config/api.config.js` (base URL, per-endpoint path and `demo` flag, polling, auth).
  `.env`: `VITE_API_BASE_URL`, `VITE_USE_DEMO_DATA`, `VITE_API_TOKEN` (public tokens only).
- Queries with the same name + params share one request (`services/queryStore.js`). Hero and Live Traffic both use
  `trafficSnapshot` `{market:'all'}`.
- Demo numbers re-roll on each fetch, so two readings of "the same" stat can differ momentarily. Existing behaviour.
- Endpoints: `appSettings, heroStats, trafficSnapshot, slots, brands, featured, votes, pricing, quoteOptions, faqs,
  brandProfile, waitlistOptions, requestQuote, saveBrandProfile, castVote, joinWaitlist, recordContactView`.
  Full table with shapes is in `README.md`.
- Contexts (`src/context/`): `SettingsContext` (theme, currency, USD rate, GST; has `meta theme-color` hex values),
  `QuoteContext` (catalog + builder state), `UIContext` (toasts, contact card), composed in `AppProviders.jsx`.

## 6. Design system (Final design handover v2.1: dark + yellow, Plus Jakarta Sans)

Source of truth: the "Spot On Top · Final design handover v2.1" PDF (13 desktop before/after pages + checklist +
developer notes). It contains **no mobile mockups and no animation pages**; mobile was built from its rules
(390px, 24px side padding, 8px grid, 64px between sections).

Tokens live in `src/styles/index.css` (CSS variables, dark + `:root.light`) and `tailwind.config.js`:

| Token | Dark | Use |
| --- | --- | --- |
| `ink-950` | `#1F1F1E` | main bg, alternate sections |
| `ink-900` / `section-a` | `#262624` | alternate sections, inner rows, inputs |
| `ink-800` | `#30302E` | cards / panels |
| `ink-750` | `#3A3A37` | hover / selected |
| `line` | `#3D3D3A` | borders |
| `fg` / `fg-muted` / `fg-subtle` | `#F5F4EE` / `#C2C0B6` / `#A8A69C` | text |
| `gold` | `#FFC72C`, gradient `#FFD24D → #F2B100` | accent, primary buttons, selected, progress |
| `mint` | `#7FD3A8` | success; text/outline/dots only, never filled bg |
| `iris` | `#8FA3D6` | USA accent and "Booked" (NO purple) |
| `coral` | `#E5534B` | errors, LIVE |
| `navy` | `#262624` | dark text on yellow |

Old token names (`iris`, `mint`, `coral`, `navy`) were intentionally kept; only values changed. Never introduce purple,
bright green fills, champagne gold, italics for accents, or another font family.

Rules: Plus Jakarta Sans only (800 headlines, tabular numbers for live/money figures, accent words yellow and upright);
rounded corners as drawn in the final build spec v2 wireframes (owner decision, Dec 2026; replaces the old 2px rule).
Tailwind radius scale: `sm` 4 · `DEFAULT` 6 · `md` 8 (small tags) · `lg` 12 (cards, panels, inputs, buttons, dashed slots)
· `xl` 16 (pop-up windows) · `full` (pills: header Book a spot, chips, dots, avatars, thin tracks); 1px borders; no heavy shadows; one thin-line icon set (lucide, strokeWidth 1.5) with a
yellow accent dot; buttons are caps with `tracking-[0.14em]`; selected tab/pill = yellow gradient + dark text, others
outlined; status tags are outlined caps with 8px corners (green open/done, blue booked, yellow selected/pending, red live).

Light theme exists (header toggle). Yellow **text** in light mode must be `#946300` (4.9:1); `#E09A00` only for dots/lines/icons.

## 7. Gotchas that will bite you

- **`cn()` is a plain class joiner (no tailwind-merge).** Conflicting classes are resolved by CSS order, not by position.
  Avoid passing a conflicting class via `className`; use `!` important prefix only when unavoidable (e.g. BrandPanel tabs).
- **80% page scale on desktop:** `html { zoom: 0.8 }` from 1024px (`src/styles/index.css`) with `PAGE_ZOOM` in
  `tailwind.config.js`. Change both together. Spec pixel sizes were converted (section h2 = 55 CSS px ≈ 44px on screen;
  hero h1 = 115px at 2xl). Breakpoints are custom: xl = 1024, 2xl = 1229. Below 1024px no zoom, literal sizes.
- **Section backgrounds:** `Section`/`LazySection` tones 900 → `section-a` (#262624); 850 and 800 → `section-b` (#1F1F1E).
  Top-level cards are `ink-800`; inner rows/inputs `ink-900`. Do not put an `ink-900` card on an `ink-900` section.
- **Scroll reveal:** `ui/Section.jsx` wraps content in `.reveal` (opacity/transform only; forced visible with reduced motion).
- **Grid overflow on phones:** single-column grids need `grid-cols-[minmax(0,1fr)]` or children get `min-w-0`.
- **`SegmentedControl`:** `stretch` = joined bar; default = separate outlined buttons that wrap. `tone` light = gold.
- **Globe (`ui/Globe.jsx`)** is a canvas drawn from `assets/globe-land.js` (2° land bitmask). It only draws cities listed in
  its `COORDS` table; a new city name from the API shows in lists/bars but not on the globe until added there.
  It pauses off-screen / tab hidden and is a still frame with reduced motion.
- **Example creatives** (`Previews.jsx`, `Creatives.jsx`) are advertiser content and must stay as supplied. Serif in the
  previews falls back to Georgia (Lora was removed).
- `ui/Flag.jsx` and `assets/images/flag-*.webp` are unused now (landmark icons replaced flags); safe to delete when asked.
- Brand data uses `tone: 'gold' | 'iris' | 'coral' | 'mint'`; `ui/Avatar.jsx` maps those keys to the softened palette.

## 8. Current state / known follow-ups

Done: full v2.1 redesign of header, hero, all 11 sections, modals, footer; dark + light; responsive 360–1920; globe,
landmarks, seal, header shrink + progress line, scroll reveal, KPI count-up, chart draw, shake on validation errors.

Open items (not done, pick up if asked):
- **TODO:** `HEIGHTS` placeholder min-heights in `src/pages/HomePage.jsx` were measured for the OLD layout. Live Traffic
  (and others) changed height, so measure the new heights at base/640/768/1024/1229 and update them to avoid layout shift.
- Animations from the handover's missing animation pages (loading hook, page transition, etc.) are not built.
- Option B pricing is applied. ALL prices live in `src/config/pricing.json`; change `"mode"` from `launch` to `full` to
  switch every screen. Open items: the Category page banner has no price in the pricing checklist (kept at its old rate,
  flagged in the JSON); USD tax rule is pending ("Taxes as applicable" shown).
- Not yet run: Lighthouse (target mobile 85+ with globe on screen), formal reduced-motion run, keyboard-only audit,
  Safari/Firefox, real-API mode regression after the redesign.
- Acceptance list from the handover: no purple / bright green fill / champagne gold / italic accents; only Plus Jakarta
  Sans loads (no Google Fonts); the same numbers on the home card and Live traffic; "Sample data · demo" visible while data
  is demo; cities only on globe/feed, never a person or IP.

## 9. Conventions

- Function components + hooks, named exports for sections/UI, default exports only where the file already uses them.
- Tailwind utility classes; tokens over hex values (hex only for brand constants like `#FFC72C`).
- Motion: only `transform`/`opacity` (plus the existing `clip-path` chart draw), under 600 ms, honour `prefers-reduced-motion`.
- Accessibility: keep roles/aria on tabs, radio groups, accordions, dialogs; visible `:focus-visible` ring (yellow).
- Comments explain *why*; match the existing comment style. No `localStorage` keys renamed (persisted state uses `utils/storage.js`).

## 10. How to verify work

1. `npm run build` must succeed.
2. Look at it in a browser at 390, 768 and 1280 px, dark and light (header toggle). If a headless browser is available
   (Playwright/Chromium), build, run `npx vite preview --port 4173` and screenshot; scroll the page first so lazy sections load.
3. Check no horizontal overflow: `document.documentElement.scrollWidth <= window.innerWidth` at 360/390/430/768.
4. Click through: currency INR/USD, quote builder (choices change the estimate; empty brand shows an error), FAQ, voting,
   contact modal, brand-panel save (reaches 3 of 3), mobile menu, theme toggle.
5. `git diff --stat -- src/demo-data src/services src/utils src/hooks src/config` should be empty for UI-only tasks.

## 11. Starting a new task: prompt template for the owner

> Read CLAUDE.md first. Task: <what you want>. Scope: <UI only / UI + data / etc.>. Deliver: <code changes / zip / report>.

If the task is ambiguous, ask one short question; otherwise state assumptions in one line and proceed.
## Update November 2026 (forms, backend, legal)
- Quote, waitlist and banner forms are real: endpoints flagged `backend: true` in `api.config.js` use the backend as soon as `VITE_API_BASE_URL` is set; a production build without it shows an error instead of faking success (`required: true`).
- The quote panel, the confirmation window, the email and the PDF all use `quoteLines()` in `utils/quote.js`. Change a line there, nowhere else.
- Brand name and company name are locked in the Banner Panel and are never sent to a server.
- Hero and Live traffic read the same traffic snapshot; click rate is calculated (contact clicks ÷ visits). Demo story is India 70% / USA 30% (`demo-data/stats.js`).
- Header and footer share one menu list (`config/navigation.js`). Labels/tags are at least 11px (12px on phones).
- `/admin` (src/pages/admin) is the website-side admin: it only calls `/api/admin/*` with the admin password (sessionStorage). It is lazy-loaded and has no site header/footer. The server's own pages in `server/public/` show the same screens.
- Vote section styles live in `styles/vote.css`, footer in `styles/footer.css` (both from the Fix Pack designs).
- Backend (`server/`) is layered: `src/server.js` → `src/app.js` → `routes/` → `controllers/` → `models/` (all SQL) with `services/`, `templates/` (emails), `middleware/`, `config/`, `utils/`. Tests in `server/tests`, seed scripts in `server/scripts`. Map in `server/README.md`. `npm test` in backend must print ALL TESTS PASSED.


## Update December 2026: final build spec v2 (Home upgrade, brand IDs, payments, live numbers)

Source: `SpotOnTop-extras/docs/final-build/` (next to the project folder) (spec PDF, visuals, content fill list, schema, catalog, icons). Full change list:
`SpotOnTop-extras/docs/FINAL_BUILD_CHANGES.md`. This section overrides section 4 where they differ.

- **Main menu** (`config/navigation.js`): Home · Connect · Commercial Terms · About Us · Blog · Contact Us, plus
  "Book a spot". Legal pages stay in the footer bar. The INR/USD switch shows only on /commercial-terms.
- **Home** (`pages/HomePage.jsx`, blocks in `components/sections/home/`): hero with intro video + live tiles →
  live banner board → how the traffic works → trust → weekly vote top 3 + short FAQ → final call to action.
  ONE data object (`hooks/useHomeData.js`) feeds hero, board totals and graphs. No price or payment word on Home.
- **Moved off Home, unchanged**: Pricing + QuoteBuilder → /commercial-terms; full vote (CommunityPick) and the
  waitlist → /connect; BrandDirectory → /brands ("See all"). Old links (/pricing, /#quote-builder, /join…) redirect
  (`utils/scroll.js` MOVED_SECTIONS). Hero, HowItWorks, Featured, BannerBoard, BrandPanel, LiveTraffic, Faq and
  JoinWaitlist files are kept but no longer on Home.
- **Book a spot** popup (`modals/BookSpotModal.jsx`, opened via `useUI().openBooking()`), fixed mobile bar
  (`layout/MobileBar.jsx`). POST /api/enquiry → draft brand + SOT-Q. 52 catalogs in `config/catalog.json`.
- **Page text**: slots F001–F096 (`content/site_content.json`). Put approved words in `content/pageContent.js`
  FINAL; drafts from the spec are in DRAFTS; empty slots show a yellow dashed box (`ui/Fill.jsx`).
- **Numbers**: demo mode = existing demo engine (+ `homeDemoPayload`); live mode = backend daily_stats. Switch in
  /admin → Numbers. Tracking (`utils/analytics.js`) runs only after cookie consent; `/internal-on` excludes a browser.
- **Backend**: new tables settings, catalog, brand_accounts (SOT-BR, name lock), payments (SOT-P), events,
  daily_stats, daily_breakdown, audit_log, members. Go-live rule enforced: approved AND (paid OR free Founding Partner).
  The vote table `brands` is unchanged (advertiser brands are `brand_accounts`). `npm test` runs both test files.

## Update 29 December 2026: rebrand (red, navy, white). OVERRIDES section 6 and any older colour, theme or logo rule

Source: `Spot_On_Top_Rebrand_Change_List.pdf` + `SpotOnTop_Developer_and_Social_Pack/`. State before it: git tag `before-rebrand-2026-12-29`.

- **Theme file** = the variables at the top of `src/styles/index.css` (names in `tailwind.config.js`). Never type a colour in a component.
  `brand` #D9231E (pressed #B71A16) with `on-brand` white · `accent` = red text (#FF5A54 in dark) · `sun` #FFC800 with `night` text, only for
  DEMO, small badges, the logo dot and "Instagram" in the source bar · `fg` navy #14151A / white · `section-a` #F4F5F9 / #181A22 · `line` #E1E3EA / #2C2F3B.
  Never yellow text on white, never white text on yellow. Second button = navy outline (white in dark). Advertiser artwork keeps its own colours.
- **Light is the default** on a first visit, even when the phone is dark (script in `index.html`; the old auto-saved "dark" is dropped once via `sot:look`).
  The toggle is remembered in `sot:theme`.
- **Logo**: `ui/Logo.jsx` shows the pack files in `public/brand/` (`on-light` / `on-dark` classes swap them). Never redraw it. Tagline "Be seen on top", no full stop.
- **Coming soon**: exactly six cards (`sections/Countdown.jsx`, icons in `ui/FacilityIcons.jsx`), no dates, prices or links. `/coupons /creators /community /news /app`
  are placeholder pages, not in the menu. Clicks are counted by `trackFeature()` (after consent; server event `feature_click`).
- **Titles**: "<Page> | Spot On Top". Share image `public/share-image.png`. Emails use `server/src/templates/layout.js`; their logo is `/brand/logo-email.png` on the live site.
- **Waiting for the owner**: Facebook, Instagram and YouTube URLs (`config/site.js`), the footer company line, the public phone number, the new hero video.
