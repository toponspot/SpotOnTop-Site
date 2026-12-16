/* The 52 catalogs (table: catalog), loaded from src/config/catalog.json on start. */
const db = require('../database/connection');

const list = () => db.prepare('SELECT code,slug,name,grp FROM catalog WHERE active=1 ORDER BY code').all();
const findByCode = (code) => db.prepare('SELECT code,slug,name,grp FROM catalog WHERE code=? AND active=1').get(code);
const findBySlug = (slug) => db.prepare('SELECT code,slug,name,grp FROM catalog WHERE slug=?').get(slug);

module.exports = { list, findByCode, findBySlug };
