const budgetService = require('../services/budgetService');

const getAuthUserId = (req) => {
  return req.user.userId || req.user._id;
};

/**
 * GET /api/trips/:tripId/budget-estimate
 * Retrieve transparent heuristic budget estimate for a trip.
 */
const getBudgetEstimate = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const { tripId } = req.params;

    const estimate = await budgetService.estimateTripBudget(userId, tripId);

    return res.status(200).json({
      success: true,
      estimate,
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
  getBudgetEstimate,
};
