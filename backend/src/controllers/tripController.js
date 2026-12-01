const tripService = require('../services/tripService');

/**
 * Helper to get authenticated user ID from req.user
 */
const getAuthUserId = (req) => {
  return req.user.userId || req.user._id;
};

/**
 * POST /api/trips
 * Create a new trip for authenticated user.
 */
const createTrip = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const trip = await tripService.createTrip(userId, req.body);

    return res.status(201).json({
      success: true,
      message: 'Trip created successfully.',
      trip: trip.toJSON(),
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
 * GET /api/trips
 * Get all trips belonging to authenticated user.
 */
const getUserTrips = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const trips = await tripService.getUserTrips(userId);

    return res.status(200).json({
      success: true,
      count: trips.length,
      trips: trips.map((t) => t.toJSON()),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/trips/:id
 * Get single trip by ID (user-isolated).
 */
const getTripById = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const trip = await tripService.getTripById(userId, req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found.',
      });
    }

    return res.status(200).json({
      success: true,
      trip: trip.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/trips/:id
 * Update trip by ID (user-isolated).
 */
const updateTrip = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const updatedTrip = await tripService.updateTrip(userId, req.params.id, req.body);

    if (!updatedTrip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Trip updated successfully.',
      trip: updatedTrip.toJSON(),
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
 * DELETE /api/trips/:id
 * Delete trip by ID (user-isolated).
 */
const deleteTrip = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    const deleted = await tripService.deleteTrip(userId, req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Trip deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTrip,
  getUserTrips,
  getTripById,
  updateTrip,
  deleteTrip,
};
