const itineraryService = require('../services/itineraryService');

const getAuthUserId = (req) => {
  return req.user.userId || req.user._id;
};

/**
 * POST /api/trips/:tripId/itinerary/generate
 * Generate or regenerate a deterministic itinerary for a trip.
 */
const generateItinerary = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const { tripId } = req.params;

    const itinerary = await itineraryService.generateItinerary(userId, tripId);

    return res.status(200).json({
      success: true,
      message: 'Itinerary generated successfully.',
      itinerary: itinerary.toJSON(),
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
 * GET /api/trips/:tripId/itinerary
 * Retrieve itinerary for a trip belonging to the authenticated user.
 */
const getItinerary = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const { tripId } = req.params;

    const itinerary = await itineraryService.getItinerary(userId, tripId);

    if (!itinerary) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary not found for this trip.',
      });
    }

    return res.status(200).json({
      success: true,
      itinerary: itinerary.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/trips/:tripId/itinerary
 * Delete itinerary for a trip belonging to the authenticated user.
 */
const deleteItinerary = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const { tripId } = req.params;

    const deleted = await itineraryService.deleteItinerary(userId, tripId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary not found for this trip.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Itinerary deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateItinerary,
  getItinerary,
  deleteItinerary,
};
