# Spot On Top backend

Node.js + Express + SQLite. Receives the quote, waitlist, banner and vote forms, saves them, sends the emails
(with the quote PDF) and serves the admin panel.

```bash
npm install
cp .env.example .env        # set ADMIN_PASS at least
npm test                    # must print ALL TESTS PASSED
npm start                   # http://localhost:3000   (admin: /admin)
npm run seed:demo           # optional: sample data for the admin panel (never on the live database)
npm run seed:vote-brands -- http://localhost:3000   # the 12 starting vote brands (server must be running)
```

From the project root the same commands are `npm run server` and `npm run seed:demo`.

## Folder structure

```
server/
├── src/
│   ├── server.js              starts the HTTP server (npm start)
│   ├── app.js                 builds the Express app: settings, middleware, static folders, routes
│   ├── config/
│   │   ├── index.js           every setting read from .env, in one place
│   │   ├── constants.js       stages, placements and prices, default space counts
│   │   ├── loadEnv.js         reads server/.env (no extra dependency)
│   │   └── paths.js           absolute paths: .env, public/, assets/fonts/
│   ├── database/
│   │   ├── connection.js      the one SQLite connection (DB_FILE)
│   │   └── schema.js          all tables, created on first start
│   ├── models/                all SQL, one file per table group
│   │   ├── lead.model.js      quote requests + waitlist
│   │   ├── banner.model.js    banner submissions
│   │   ├── brand.model.js     brands in the weekly vote
│   │   └── vote.model.js      votes, voting codes, weekly winners
│   ├── controllers/           what each address does (validate → model → answer → emails)
│   │   ├── lead.controller.js       POST /api/quote, /api/waitlist
│   │   ├── banner.controller.js     /api/banner, /api/banners/*, /api/banner/edit/:token
│   │   ├── vote.controller.js       /api/vote/*
│   │   ├── health.controller.js     /healthz
│   │   └── admin/                   leads, banners, brands for /api/admin/*
│   ├── routes/                which address goes to which controller and middleware
│   │   ├── index.js           mounts everything under /api and /api/admin
│   │   └── lead / banner / vote / admin .routes.js
│   ├── middleware/
│   │   ├── cors.js            ALLOWED_ORIGINS
│   │   ├── adminAuth.js       admin login (ADMIN_USER / ADMIN_PASS)
│   │   ├── formGuard.js       spam limit per IP (RATE_MAX) + honeypot field
│   │   └── noSniff.js         safe serving of uploaded images
│   ├── services/
│   │   ├── mail.service.js            SMTP (logs instead when SMTP_HOST is empty)
│   │   ├── crm.service.js             optional CRM webhook
│   │   ├── upload.service.js          image checks and storage (/uploads)
│   │   ├── quoteDocument.service.js   quote email body + quote PDF
│   │   └── vote.service.js            voting week, ranking, winner, hashing
│   ├── templates/             email subjects and HTML
│   │   ├── layout.js          shared frame of the banner emails
│   │   ├── bannerEmails.js    received, new submission, edit waiting, approved, paid, live, rejected / changes
│   │   ├── leadEmails.js      quote and waitlist emails
│   │   └── voteEmails.js      voting code
│   └── utils/                 small helpers: sanitize, validators, html escaping, money/date format, time
├── public/                    the server's own admin pages, served at /admin (login required)
├── assets/fonts/              fonts used in the quote PDF
├── scripts/                   seed-demo.js, seed-vote-brands.js
├── tests/smoke.test.js        npm test: checks every endpoint on a temporary database
├── data/                      created on first start: database + uploads (never commit)
├── .env.example
└── package.json
```

## How a request flows

`app.js` (JSON body, CORS) → `routes/*` (address + middleware such as `formGuard` or `adminAuth`) →
`controllers/*` (validation and the answer) → `models/*` (SQL) → after answering: `services/mail.service.js`
with a template from `templates/*`, and `services/crm.service.js` for new leads.

## Addresses

| Method | Address | Notes |
| --- | --- | --- |
| POST | /api/quote | quote request (spam guard) |
| POST | /api/waitlist | waitlist signup (spam guard) |
| POST | /api/banner | banner submission (spam guard) |
| GET | /api/banners/live | live banners for the website |
| GET | /api/banners/availability | free spaces per placement |
| GET / POST | /api/banner/edit/:token | brand's private edit link (brand and company stay locked) |
| GET | /api/vote/brands · /api/vote/winner | weekly vote board, last week's winner |
| POST | /api/vote/otp · /api/vote/cast | voting code, cast vote (spam guard) |
| GET / PATCH | /api/admin/leads · /api/admin/leads/:id | admin login |
| GET | /api/admin/export.csv | admin login |
| GET / PATCH | /api/admin/banners · /api/admin/banners/:id | admin login |
| GET / POST | /api/admin/brands | admin login |
| GET | /admin/* | server admin pages, admin login |
| GET | /uploads/* | uploaded images |
| GET | /healthz | returns `ok` |


## Final build spec v2 (December 2026)

New public addresses: `GET /api/home?range=7|30|90` (one object for the Home page), `POST /api/track` (browser events,
JSON or text/plain from sendBeacon), `GET /api/catalog`, `POST /api/enquiry` (Book a spot → draft brand + SOT-Q),
`POST /api/contact` (→ SOT-C), `GET /api/votes/weekly` (top 3). `GET /api/banners/live` now also returns Scheduled
banners, the Founding Partner flag, catalog and (live mode) per-banner views, clicks and rate.

New admin addresses (login needed): `POST /api/admin/leads/:id/banner` (Create banner from an approved enquiry),
`GET /api/admin/brand-accounts`, `PATCH /api/admin/brand/:id`, `POST /api/admin/brand/:id/activate`,
`POST /api/admin/brand/:id/unlock` (reason required), `GET /api/admin/payments`, `GET /api/admin/payments.csv`,
`POST /api/admin/payment`, `POST /api/admin/payment/:id/paid`, `POST /api/admin/payment/:id/refunded`,
`GET /api/admin/numbers`, `POST /api/admin/mode`, `POST /api/admin/settings`, `GET /api/admin/audit`.
Razorpay (P1): `POST /api/webhooks/razorpay` (needs RAZORPAY_WEBHOOK_SECRET).

New files: `models/{settings,catalog,brandAccount,payment,audit,stats}.model.js`, `services/{stats,payment,brandAccount}.service.js`,
`controllers/{enquiry,home,webhook}.controller.js`, `controllers/admin/{brandAccounts,payments,numbers}.controller.js`,
`routes/site.routes.js`, `templates/finalBuildEmails.js`, `utils/ist.js`, `config/catalog.json`, `tests/final-build.test.js`.
The database is upgraded in place on start (new tables and columns only; nothing is dropped or renamed).
