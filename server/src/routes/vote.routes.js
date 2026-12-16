/* /api/vote/* */
const { Router } = require('express');
const formGuard = require('../middleware/formGuard');
const vote = require('../controllers/vote.controller');

const router = Router();
router.get('/brands', vote.board);
router.get('/winner', vote.winner);
router.post('/otp', formGuard, vote.sendCode);
router.post('/cast', formGuard, vote.cast);

module.exports = router;
