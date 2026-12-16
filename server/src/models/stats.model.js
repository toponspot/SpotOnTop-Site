/* Tracking events and daily totals (tables: events, daily_stats, daily_breakdown). All SQL for numbers lives here. */
const db = require('../database/connection');

const insertEvent = (e) => db.prepare(`INSERT INTO events (ts,day,type,banner_id,view_id,session_id,visitor_id,source,medium,campaign,country,device,is_bot,is_internal)
  VALUES (@ts,@day,@type,@banner_id,@view_id,@session_id,@visitor_id,@source,@medium,@campaign,@country,@device,@is_bot,@is_internal)`).run(e);

const hasVisit = (session, day) => !!db.prepare("SELECT 1 FROM events WHERE type='visit' AND session_id=? AND day=? LIMIT 1").get(session, day);
const hasImpression = (session, banner, view) => !!db.prepare("SELECT 1 FROM events WHERE type='impression' AND session_id=? AND banner_id=? AND view_id=? LIMIT 1").get(session, banner, view);
const lastOfType = (type, session, banner) => db.prepare('SELECT ts FROM events WHERE type=? AND session_id=? AND banner_id IS ? ORDER BY id DESC LIMIT 1').get(type, session, banner)?.ts;
const countSince = (session, sinceIso) => db.prepare('SELECT COUNT(*) c FROM events WHERE session_id=? AND ts>=?').get(session, sinceIso).c;
const markSessionBot = (session) => db.prepare('UPDATE events SET is_bot=1 WHERE session_id=?').run(session);

const CLEAN = 'is_bot=0 AND is_internal=0';

/** Rebuilds the totals of one IST day from the raw events (safe to run again and again). */
const refreshDay = db.transaction((day) => {
  db.prepare('DELETE FROM daily_stats WHERE day=?').run(day);
  db.prepare('DELETE FROM daily_breakdown WHERE day=?').run(day);
  db.prepare(`INSERT INTO daily_stats (day,banner_id,visits,visitors,impressions,clicks,contact_clicks)
    SELECT @day,0,
      COUNT(DISTINCT CASE WHEN type='visit' THEN session_id END),
      COUNT(DISTINCT CASE WHEN type='visit' THEN visitor_id END),
      COALESCE(SUM(type='impression'),0), COALESCE(SUM(type='click'),0), COALESCE(SUM(type='contact_click'),0)
    FROM events WHERE day=@day AND ${CLEAN}`).run({ day });
  db.prepare(`INSERT INTO daily_stats (day,banner_id,visits,visitors,impressions,clicks,contact_clicks)
    SELECT @day,banner_id,0,0,SUM(type='impression'),SUM(type='click'),SUM(type='contact_click')
    FROM events WHERE day=@day AND banner_id IS NOT NULL AND ${CLEAN} GROUP BY banner_id`).run({ day });
  const dims = {
    source: "COALESCE(NULLIF(source,''),'direct')",
    country: "COALESCE(NULLIF(country,''),'unknown')",
    device: "COALESCE(NULLIF(device,''),'unknown')",
    // Traffic by interest: utm_campaign is the catalog slug; anything else counts as "general" (spec section 12).
    interest: "CASE WHEN campaign IN (SELECT slug FROM catalog) THEN campaign ELSE 'general' END",
  };
  for (const [dim, expr] of Object.entries(dims)) {
    db.prepare(`INSERT INTO daily_breakdown (day,dim,val,visits) SELECT @day,'${dim}',v,COUNT(DISTINCT session_id) FROM
      (SELECT ${expr} v, session_id FROM events WHERE day=@day AND type='visit' AND ${CLEAN}) GROUP BY v`).run({ day });
  }
});

const siteDay = (day) => db.prepare('SELECT * FROM daily_stats WHERE day=? AND banner_id=0').get(day);
const siteSeries = (from, to) => db.prepare('SELECT day,visits,visitors,impressions,clicks,contact_clicks FROM daily_stats WHERE banner_id=0 AND day>=? AND day<=? ORDER BY day').all(from, to);
const breakdown = (dim, from, to) => db.prepare('SELECT val, SUM(visits) visits FROM daily_breakdown WHERE dim=? AND day>=? AND day<=? GROUP BY val ORDER BY visits DESC').all(dim, from, to);
const peopleNow = (sinceIso) => db.prepare(`SELECT COUNT(DISTINCT session_id) c FROM events WHERE ts>=? AND ${CLEAN}`).get(sinceIso).c;

/** Per-banner totals over a range of days: { banner_id: { impressions, clicks, contact_clicks } }. */
function bannerTotals(ids, from = '0000-00-00', to = '9999-12-31') {
  if (!ids.length) return {};
  const rows = db.prepare(`SELECT banner_id, SUM(impressions) impressions, SUM(clicks) clicks, SUM(contact_clicks) contact_clicks FROM daily_stats
    WHERE banner_id IN (${ids.map(() => '?').join(',')}) AND day>=? AND day<=? GROUP BY banner_id`).all(...ids, from, to);
  return Object.fromEntries(rows.map((r) => [r.banner_id, r]));
}

const purgeBefore = (day) => db.prepare('DELETE FROM events WHERE day<?').run(day);

module.exports = { insertEvent, hasVisit, hasImpression, lastOfType, countSince, markSessionBot, refreshDay, siteDay, siteSeries, breakdown, peopleNow, bannerTotals, purgeBefore };
