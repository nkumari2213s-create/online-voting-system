const express = require('express');
const votingController = require('../controllers/votingController');
const { requireAuth, requireOtpVerified } = require('../middleware/auth');

const router = express.Router();

router.get('/ballot', votingController.getBallotData);
router.post('/cast', requireAuth, requireOtpVerified, votingController.castVote);
router.get('/verify/:hash', votingController.verifyReceipt);

module.exports = router;
