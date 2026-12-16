/* /api/admin/*  Every route needs the admin login. The login is checked per route, so an unknown
   admin address still answers 404 (as before), not 401. */
const { Router } = require('express');
const adminAuth = require('../middleware/adminAuth');
const leads = require('../controllers/admin/leads.controller');
const banners = require('../controllers/admin/banners.controller');
const brands = require('../controllers/admin/brands.controller');
const accounts = require('../controllers/admin/brandAccounts.controller');
const payments = require('../controllers/admin/payments.controller');
const numbers = require('../controllers/admin/numbers.controller');

const router = Router();
router.get('/leads', adminAuth, leads.list);
router.patch('/leads/:id', adminAuth, leads.update);
router.get('/export.csv', adminAuth, leads.exportCsv);

router.get('/banners', adminAuth, banners.list);
router.patch('/banners/:id', adminAuth, banners.update);

router.get('/brands', adminAuth, brands.list);
router.post('/brands', adminAuth, brands.save);

// Final build spec section 15 / 16
router.post('/leads/:id/banner', adminAuth, banners.createFromLead);          // "Create banner" from an approved enquiry
router.get('/brand-accounts', adminAuth, accounts.list);
router.patch('/brand/:id', adminAuth, accounts.update);
router.post('/brand/:id/activate', adminAuth, accounts.activate);            // brand ID + lock (paid or Founding Partner)
router.post('/brand/:id/unlock', adminAuth, accounts.unlock);                // needs a reason, audit-logged
router.get('/payments', adminAuth, payments.list);
router.get('/payments.csv', adminAuth, payments.exportCsv);
router.post('/payment', adminAuth, payments.create);
router.post('/payment/:id/paid', adminAuth, payments.markPaid);
router.post('/payment/:id/refunded', adminAuth, payments.markRefunded);
router.get('/numbers', adminAuth, numbers.numbers);
router.post('/mode', adminAuth, numbers.setMode);
router.post('/settings', adminAuth, numbers.saveSettings);
router.get('/audit', adminAuth, numbers.audit);

module.exports = router;
