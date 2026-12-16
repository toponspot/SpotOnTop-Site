/* All API routes. Public forms and data under /api, the team's admin API under /api/admin. */
const { Router } = require('express');
const leadRoutes = require('./lead.routes');
const bannerRoutes = require('./banner.routes');
const voteRoutes = require('./vote.routes');
const adminRoutes = require('./admin.routes');
const siteRoutes = require('./site.routes');
const { health } = require('../controllers/health.controller');

const router = Router();
router.use('/api', leadRoutes);
router.use('/api', bannerRoutes);
router.use('/api/vote', voteRoutes);
router.use('/api', siteRoutes);
router.use('/api/admin', adminRoutes);
router.get('/healthz', health);

module.exports = router;
