/* Spot On Top backend: quote requests, waitlist, banners, weekly vote and the admin panel.
   Node 18+. Run: npm install && cp .env.example .env && npm start */
const config = require('./config');
const app = require('./app');

if (require.main === module) {
  app.listen(config.port, () => console.log(`Spot On Top backend on :${config.port}  (demo mode: ${config.demoMode})  admin: /admin`));
  // Numbers: finalise yesterday at 00:05 IST, refresh today every 5 minutes, keep raw events 90 days.
  require('./services/stats.service').startStatsJobs();
}

module.exports = app;
