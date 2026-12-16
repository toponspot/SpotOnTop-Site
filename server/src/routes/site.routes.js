/* Final build spec endpoints for the website: /api/home, /api/track, /api/catalog, /api/enquiry, /api/contact, /api/votes/weekly. */
const express = require('express');
const formGuard = require('../middleware/formGuard');
const home = require('../controllers/home.controller');
const enquiry = require('../controllers/enquiry.controller');
const vote = require('../controllers/vote.controller');

const router = express.Router();
router.get('/home', home.home);
router.post('/track', express.text({ type: 'text/plain', limit: '64kb' }), home.track); // sendBeacon sends text/plain
router.get('/catalog', enquiry.catalog);
router.post('/enquiry', formGuard, enquiry.createEnquiry);
router.post('/contact', formGuard, enquiry.createContact);
router.get('/votes/weekly', vote.weekly);

module.exports = router;
