/* Spot On Top backend: quote requests, waitlist, banners, weekly vote and the admin panel.
   Node 22+ (better-sqlite3 13). Run: npm install && cp .env.example .env && npm start */
const config = require('./config');
const app = require('./app');

// Always listen when this file is loaded: hosts like Hostinger start it through their own launcher
// (require), so a `require.main === module` check would never start the server. Tests and scripts load app.js instead.
app.listen(config.port, () => console.log(`Spot On Top backend on :${config.port}  (demo mode: ${config.demoMode})  admin: /admin`));
// Numbers: finalise yesterday at 00:05 IST, refresh today every 5 minutes, keep raw events 90 days.
require('./services/stats.service').startStatsJobs();

module.exports = app;
