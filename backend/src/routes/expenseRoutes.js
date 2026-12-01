const express = require('express');
const {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
} = require('../controllers/expenseController');
const authenticate = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

// Enforce authentication on all expense routes
router.use(authenticate);

// GET /api/trips/:tripId/expenses/summary
router.get('/summary', getExpenseSummary);

// POST & GET /api/trips/:tripId/expenses
router.route('/')
  .post(createExpense)
  .get(getExpenses);

// GET, PUT & DELETE /api/trips/:tripId/expenses/:expenseId
router.route('/:expenseId')
  .get(getExpenseById)
  .put(updateExpense)
  .delete(deleteExpense);

module.exports = router;
