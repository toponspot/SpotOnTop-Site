/* One SQLite connection for the whole server. The file is created on first start (DB_FILE, default ./data/spotontop.db,
   relative to the folder the server is started from). */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const config = require('../config');
const { createSchema } = require('./schema');

const DB_FILE = config.dbFile;
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

const db = new Database(DB_FILE);
db.pragma('journal_mode = WAL');
createSchema(db);

module.exports = db;
