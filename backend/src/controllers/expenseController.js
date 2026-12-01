const expenseService = require('../services/expenseService');

const getAuthUserId = (req) => {
  return req.user.userId || req.user._id;
};

/**
 * POST /api/trips/:tripId/expenses
 * Create a new expense for a user's trip.
 */
const createExpense = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const { tripId } = req.params;

    const expense = await expenseService.createExpense(userId, tripId, req.body);

    return res.status(201).json({
      success: true,
      message: 'Expense created successfully.',
      expense: expense.toJSON(),
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

/**
 * GET /api/trips/:tripId/expenses
 * Retrieve all expenses belonging to the user and trip.
 */
const getExpenses = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const { tripId } = req.params;

    const expenses = await expenseService.getExpenses(userId, tripId);

    return res.status(200).json({
      success: true,
      count: expenses.length,
      expenses: expenses.map((e) => e.toJSON()),
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

/**
 * GET /api/trips/:tripId/expenses/:expenseId
 * Retrieve single expense by ID (user & trip isolated).
 */
const getExpenseById = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const { tripId, expenseId } = req.params;

    const expense = await expenseService.getExpenseById(userId, tripId, expenseId);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found.',
      });
    }

    return res.status(200).json({
      success: true,
      expense: expense.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/trips/:tripId/expenses/:expenseId
 * Update expense by ID (user & trip isolated).
 */
const updateExpense = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const { tripId, expenseId } = req.params;

    const updated = await expenseService.updateExpense(userId, tripId, expenseId, req.body);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Expense updated successfully.',
      expense: updated.toJSON(),
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

/**
 * DELETE /api/trips/:tripId/expenses/:expenseId
 * Delete expense by ID (user & trip isolated).
 */
const deleteExpense = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const { tripId, expenseId } = req.params;

    const deleted = await expenseService.deleteExpense(userId, tripId, expenseId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Expense deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/trips/:tripId/expenses/summary
 * Retrieve aggregated expense summary and budget vs actual analytics.
 */
const getExpenseSummary = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const { tripId } = req.params;

    const summary = await expenseService.getExpenseSummary(userId, tripId);

    return res.status(200).json({
      success: true,
      summary,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

module.exports = {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
};
