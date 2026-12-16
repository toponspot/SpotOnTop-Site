/* /api/banner*, /api/banners/* */
const { Router } = require('express');
const formGuard = require('../middleware/formGuard');
const banner = require('../controllers/banner.controller');

const router = Router();
router.post('/banner', formGuard, banner.submit);
router.get('/banners/live', banner.listLive);
router.get('/banners/availability', banner.availability);
router.get('/banner/edit/:token', banner.getForEdit);
router.post('/banner/edit/:token', formGuard, banner.saveEdit);

module.exports = router;
