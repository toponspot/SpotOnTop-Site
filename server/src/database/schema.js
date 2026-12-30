/* All tables. CREATE ... IF NOT EXISTS, so it is safe on every start and keeps existing data. */

function createSchema(db) {
  // ---- quote requests and waitlist signups ----
  db.exec(`
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ref TEXT UNIQUE,                -- SOT-Q-0001 / SOT-W-0001
  type TEXT NOT NULL,             -- quote | waitlist
  status TEXT NOT NULL DEFAULT 'New',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  name TEXT, email TEXT, phone TEXT, company TEXT, role TEXT,
  placement TEXT, duration_months INTEGER, audience TEXT, extras TEXT,
  currency TEXT, subtotal REAL, discount REAL, gst REAL, total REAL,
  founding_rate INTEGER DEFAULT 0,
  brand_name TEXT, message TEXT,
  utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, referrer TEXT, page TEXT,
  consent_at TEXT, is_demo INTEGER DEFAULT 1, owner TEXT, notes TEXT,
  lines TEXT                      -- JSON: the exact quote lines the visitor saw [{label, amount}]
);
CREATE INDEX IF NOT EXISTS idx_leads_type_status ON leads(type, status);
`);
  try { db.exec('ALTER TABLE leads ADD COLUMN lines TEXT'); } catch (e) { /* column already exists */ }

  // ---- banner submissions ----
  db.exec(`CREATE TABLE IF NOT EXISTS banners (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT UNIQUE, created_at TEXT, updated_at TEXT, status TEXT DEFAULT 'Submitted',
    brand_name TEXT, company TEXT, contact_name TEXT, email TEXT, phone TEXT, website TEXT,
    placement TEXT, months INTEGER, start_date TEXT, end_date TEXT, pitch TEXT, accent TEXT, logo_file TEXT, image_file TEXT,
    amount REAL DEFAULT 0, currency TEXT DEFAULT 'INR', payment_status TEXT DEFAULT 'Unpaid', payment_ref TEXT, paid_at TEXT,
    edit_token TEXT UNIQUE, pending TEXT, review_notes TEXT, owner TEXT, consent_at TEXT, rights_confirmed INTEGER DEFAULT 0, is_demo INTEGER DEFAULT 1, utm_source TEXT, utm_campaign TEXT);`);

  // ---- weekly vote ----
  db.exec(`
  CREATE TABLE IF NOT EXISTS brands (id TEXT PRIMARY KEY, name TEXT NOT NULL, hook TEXT, category TEXT, city TEXT, logo_url TEXT, status TEXT DEFAULT 'active', is_demo INTEGER DEFAULT 1, created_at TEXT);
  CREATE TABLE IF NOT EXISTS votes (id INTEGER PRIMARY KEY AUTOINCREMENT, cycle TEXT NOT NULL, brand_id TEXT NOT NULL, email_hash TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(cycle, email_hash));
  CREATE TABLE IF NOT EXISTS vote_otps (email_hash TEXT PRIMARY KEY, code_hash TEXT, expires_at INTEGER, tries INTEGER DEFAULT 0);
  CREATE TABLE IF NOT EXISTS winners (cycle TEXT PRIMARY KEY, brand_id TEXT, votes INTEGER);`);

  createFinalBuildSchema(db);
}

/** Adds a column if it is missing (SQLite has no ADD COLUMN IF NOT EXISTS). */
function addColumn(db, table, column, type) {
  try { db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`); } catch (e) { /* column already exists */ }
}

/*
 * Final build spec v2 (12 Dec 2026), section 14. Only what was missing is added; nothing existing is renamed or dropped.
 * Name map between the spec and this database:
 *   spec "enquiries"  = the existing `leads` table (type 'quote', ref SOT-Q-nnnn)
 *   spec "brands"     = the new `brand_accounts` table (SOT-BR-nnnn). The existing `brands` table is the weekly-vote list and stays as it is.
 *   spec "banners"    = the existing `banners` table (status names in Title Case: Submitted, In review, ... Live, Ended)
 *   spec "vote_weeks" = the existing `cycle` column of `votes` (one vote per email per week is already UNIQUE(cycle, email_hash))
 */
function createFinalBuildSchema(db) {
  db.exec(`
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS catalog (code TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, grp TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1);

-- One real company / brand. brand_code (SOT-BR-0001) is created ONLY when paid or activated as a free Founding Partner.
CREATE TABLE IF NOT EXISTS brand_accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  brand_code TEXT UNIQUE,
  brand_name TEXT NOT NULL,          -- LOCKED once brand_code exists
  company_name TEXT NOT NULL,        -- legal name; LOCKED once brand_code exists
  gstin TEXT, gst_legal_name TEXT, gst_trade_name TEXT,
  gst_verified INTEGER NOT NULL DEFAULT 0,
  verify_note TEXT,
  country TEXT NOT NULL DEFAULT 'IN', -- IN | US | OT
  website TEXT,
  catalog_main TEXT, catalog_second TEXT,
  is_founding_partner INTEGER NOT NULL DEFAULT 0,
  locked_at TEXT,
  contact_name TEXT, contact_email TEXT, contact_phone TEXT,
  is_demo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL, updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_brand_accounts_code ON brand_accounts(brand_code);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ref TEXT NOT NULL UNIQUE,          -- SOT-P-0001
  banner_id INTEGER NOT NULL,
  lane TEXT NOT NULL,                -- upi | razorpay
  amount REAL NOT NULL,              -- total incl. GST
  gst_amount REAL NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'pending', -- pending | paid | failed | refunded
  upi_utr TEXT, rzp_link_id TEXT, rzp_payment_id TEXT UNIQUE,
  amount_received REAL, tds_note TEXT,
  invoice_no TEXT UNIQUE,
  paid_at TEXT, marked_by TEXT, flag TEXT,
  created_at TEXT NOT NULL, updated_at TEXT
);

-- Raw tracking events, kept 90 days.
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL, day TEXT NOT NULL, -- day = IST calendar day
  type TEXT NOT NULL,                  -- visit | impression | click | contact_click | feature_click
  banner_id INTEGER, view_id TEXT,
  session_id TEXT NOT NULL, visitor_id TEXT NOT NULL,
  source TEXT, medium TEXT, campaign TEXT, country TEXT, device TEXT,
  is_bot INTEGER NOT NULL DEFAULT 0, is_internal INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_events_ts ON events(ts, type);
CREATE INDEX IF NOT EXISTS idx_events_day ON events(day, type);
CREATE INDEX IF NOT EXISTS idx_events_banner ON events(banner_id, ts);

-- Daily totals: the ONE source for every number on the site.
CREATE TABLE IF NOT EXISTS daily_stats (
  day TEXT NOT NULL, banner_id INTEGER NOT NULL DEFAULT 0, -- 0 = whole site
  visits INTEGER NOT NULL DEFAULT 0, visitors INTEGER NOT NULL DEFAULT 0,
  impressions INTEGER NOT NULL DEFAULT 0, clicks INTEGER NOT NULL DEFAULT 0, contact_clicks INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, banner_id)
);
CREATE TABLE IF NOT EXISTS daily_breakdown (
  day TEXT NOT NULL, dim TEXT NOT NULL, val TEXT NOT NULL, visits INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, dim, val)
);

-- Community members (phase 2: table only, no screens yet).
CREATE TABLE IF NOT EXISTS members (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT NOT NULL UNIQUE, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, phone TEXT,
  show_profile INTEGER NOT NULL DEFAULT 0, plan TEXT, status TEXT NOT NULL DEFAULT 'pending', digest_email INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, admin TEXT NOT NULL, action TEXT NOT NULL,
  entity TEXT NOT NULL, entity_ref TEXT NOT NULL, detail TEXT
);`);

  // Enquiries (leads): the Book-a-spot popup and the Contact Us form add these fields.
  for (const [c, t] of [['brand_account_id', 'INTEGER'], ['catalog_main', 'TEXT'], ['catalog_second', 'TEXT'], ['gstin', 'TEXT'], ['country', 'TEXT'],
    ['website', 'TEXT'], ['banner_mode', 'TEXT'], ['banner_file', 'TEXT'], ['origin', 'TEXT']]) addColumn(db, 'leads', c, t);
  // Banners: link to the enquiry and the brand account; free Founding Partner flag.
  for (const [c, t] of [['lead_id', 'INTEGER'], ['brand_account_id', 'INTEGER'], ['is_free_partner', 'INTEGER DEFAULT 0'], ['catalog_main', 'TEXT']]) addColumn(db, 'banners', c, t);

  // Default settings (only written if missing).
  const t = new Date().toISOString();
  const put = db.prepare('INSERT OR IGNORE INTO settings (key,value,updated_at) VALUES (?,?,?)');
  for (const [k, v] of [['DATA_MODE', 'demo'], ['LIVE_SINCE', ''], ['PAYMENT_THRESHOLD_INR', '50000'], ['GST_RATE', '18']]) put.run(k, v, t);

  // The 52 catalogs (data/catalog.csv of the build package).
  const add = db.prepare('INSERT OR IGNORE INTO catalog (code,slug,name,grp,active) VALUES (?,?,?,?,1)');
  for (const c of require('../config/catalog.json')) add.run(c.code, c.slug, c.name, c.group);
}

module.exports = { createSchema };
