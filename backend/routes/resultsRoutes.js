const express = require('express');
const resultsController = require('../controllers/resultsController');

const router = express.Router();

router.get('/', resultsController.getLiveResults);

module.exports = router;
