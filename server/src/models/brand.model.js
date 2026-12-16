/* Brands in the weekly vote (table: brands), with their vote count for a voting week. */
const db = require('../database/connection');

/** Active brands with this week's votes (unsorted). */
function listActiveWithVotes(cycle) {
  return db.prepare(`SELECT b.id,b.name,b.hook,b.category,b.city,b.logo_url,b.is_demo,
      (SELECT COUNT(*) FROM votes v WHERE v.cycle=? AND v.brand_id=b.id) votes FROM brands b WHERE b.status='active'`).all(cycle);
}

/** Every brand, hidden ones too (admin), active first then by votes and name. */
function listAllWithVotes(cycle) {
  return db.prepare(`SELECT b.id,b.name,b.hook,b.category,b.city,b.logo_url,b.status,b.is_demo,
      (SELECT COUNT(*) FROM votes v WHERE v.cycle=? AND v.brand_id=b.id) votes FROM brands b ORDER BY (b.status='active') DESC, votes DESC, b.name`).all(cycle);
}

const findPublicById = (id) => db.prepare('SELECT id,name,hook,category,city,logo_url,is_demo FROM brands WHERE id=?').get(id);
const isActive = (id) => !!db.prepare("SELECT 1 FROM brands WHERE id=? AND status='active'").get(id);

/** Adds a brand or updates the one with the same id. */
function upsert(p) {
  db.prepare(`INSERT INTO brands (id,name,hook,category,city,logo_url,status,is_demo,created_at) VALUES (@id,@name,@hook,@category,@city,@logo_url,@status,@is_demo,@t)
      ON CONFLICT(id) DO UPDATE SET name=@name,hook=@hook,category=@category,city=@city,logo_url=@logo_url,status=@status,is_demo=@is_demo`)
    .run(p);
}

module.exports = { listActiveWithVotes, listAllWithVotes, findPublicById, isActive, upsert };
