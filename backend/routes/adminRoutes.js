const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', adminController.getAdminOverview);
router.patch('/elections/:id/status', adminController.updateElectionStatus);
router.post('/candidates', adminController.addCandidateOrParty);

module.exports = router;
