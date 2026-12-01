const express = require('express');
const { getBudgetEstimate } = require('../controllers/budgetController');
const authenticate = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

// Enforce authentication on budget routes
router.use(authenticate);

// GET /api/trips/:tripId/budget-estimate
router.get('/', getBudgetEstimate);

module.exports = router;
