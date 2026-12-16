/* /api/quote and /api/waitlist */
const { Router } = require('express');
const formGuard = require('../middleware/formGuard');
const lead = require('../controllers/lead.controller');

const router = Router();
router.post('/quote', formGuard, lead.requestQuote);
router.post('/waitlist', formGuard, lead.joinWaitlist);

module.exports = router;
