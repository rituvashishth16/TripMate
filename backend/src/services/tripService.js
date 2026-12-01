const mongoose = require('mongoose');
const Trip = require('../models/Trip');

const ALLOWED_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];
const ALLOWED_STATUSES = ['planned', 'ongoing', 'completed'];

/**
 * Validate trip input fields.
 * Returns array of error message strings, or empty array if valid.
 */
const validateTripInput = (data, isUpdate = false, existingTrip = null) => {
  const errors = [];

  // Destination validation
  if (!isUpdate || data.destination !== undefined) {
    if (!data.destination || typeof data.destination !== 'string' || data.destination.trim() === '') {
      errors.push('Destination is required and cannot be empty.');
    }
  }

  // Dates validation
  let start = data.startDate !== undefined ? new Date(data.startDate) : (existingTrip ? new Date(existingTrip.startDate) : null);
  let end = data.endDate !== undefined ? new Date(data.endDate) : (existingTrip ? new Date(existingTrip.endDate) : null);

  if (!isUpdate || data.startDate !== undefined) {
    if (!data.startDate) {
      errors.push('Start date is required.');
    } else if (isNaN(new Date(data.startDate).getTime())) {
      errors.push('Start date must be a valid date.');
    }
  }

  if (!isUpdate || data.endDate !== undefined) {
    if (!data.endDate) {
      errors.push('End date is required.');
    } else if (isNaN(new Date(data.endDate).getTime())) {
      errors.push('End date must be a valid date.');
    }
  }

  // Cross-date validation
  if (start && end && !isNaN(start.getTime()) && !isNaN(end.getTime())) {
    if (end < start) {
      errors.push('End date cannot be earlier than start date.');
    }
  }

  // Travelers validation
  if (!isUpdate || data.travelers !== undefined) {
    if (
      data.travelers === undefined ||
      data.travelers === null ||
      !Number.isInteger(Number(data.travelers)) ||
      Number(data.travelers) < 1
    ) {
      errors.push('Travelers must be a whole integer greater than or equal to 1.');
    }
  }

  // Budget validation
  if (data.budget !== undefined && data.budget !== null) {
    if (isNaN(Number(data.budget)) || Number(data.budget) < 0) {
      errors.push('Budget must be a non-negative number.');
    }
  }

  // Currency validation
  if (data.currency !== undefined) {
    if (!ALLOWED_CURRENCIES.includes(data.currency)) {
      errors.push(`Currency must be one of: ${ALLOWED_CURRENCIES.join(', ')}.`);
    }
  }

  // Status validation
  if (data.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(data.status)) {
      errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
    }
  }

  // Notes validation
  if (data.notes !== undefined && data.notes !== null) {
    if (typeof data.notes !== 'string' || data.notes.length > 500) {
      errors.push('Notes cannot exceed 500 characters.');
    }
  }

  return errors;
};

/**
 * Create a new Trip for the authenticated user.
 */
const createTrip = async (userId, tripData) => {
  const validationErrors = validateTripInput(tripData, false);
  if (validationErrors.length > 0) {
    const error = new Error(validationErrors.join(' '));
    error.statusCode = 400;
    throw error;
  }

  const payload = {
    userId,
    destination: tripData.destination.trim(),
    startDate: new Date(tripData.startDate),
    endDate: new Date(tripData.endDate),
    travelers: Number(tripData.travelers),
    currency: tripData.currency || 'INR',
    budget: tripData.budget !== undefined && tripData.budget !== null ? Number(tripData.budget) : 0,
    status: tripData.status || 'planned',
    notes: tripData.notes ? String(tripData.notes).trim() : '',
  };

  const trip = await Trip.create(payload);
  return trip;
};

/**
 * Retrieve all trips belonging strictly to the authenticated user.
 */
const getUserTrips = async (userId) => {
  return await Trip.find({ userId }).sort({ createdAt: -1 });
};

/**
 * Retrieve a single trip by ID, enforcing user ownership.
 */
const getTripById = async (userId, tripId) => {
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return null;
  }

  return await Trip.findOne({ _id: tripId, userId });
};

/**
 * Update an existing trip owned by the authenticated user.
 */
const updateTrip = async (userId, tripId, updateData) => {
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return null;
  }

  // Find existing trip belonging to user
  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    return null;
  }

  // Protect immutable fields
  const safeData = { ...updateData };
  delete safeData._id;
  delete safeData.userId;
  delete safeData.createdAt;
  delete safeData.updatedAt;

  // Validate update data
  const validationErrors = validateTripInput(safeData, true, trip);
  if (validationErrors.length > 0) {
    const error = new Error(validationErrors.join(' '));
    error.statusCode = 400;
    throw error;
  }

  // Apply updates
  if (safeData.destination !== undefined) trip.destination = safeData.destination.trim();
  if (safeData.startDate !== undefined) trip.startDate = new Date(safeData.startDate);
  if (safeData.endDate !== undefined) trip.endDate = new Date(safeData.endDate);
  if (safeData.travelers !== undefined) trip.travelers = Number(safeData.travelers);
  if (safeData.currency !== undefined) trip.currency = safeData.currency;
  if (safeData.budget !== undefined) trip.budget = Number(safeData.budget);
  if (safeData.status !== undefined) trip.status = safeData.status;
  if (safeData.notes !== undefined) trip.notes = String(safeData.notes).trim();

  await trip.save();
  return trip;
};

/**
 * Delete a trip owned by the authenticated user.
 * Cascades deletion to any associated itinerary for this trip.
 */
const deleteTrip = async (userId, tripId) => {
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return false;
  }

  const result = await Trip.deleteOne({ _id: tripId, userId });
  if (result.deletedCount === 1) {
    // Cascade delete associated itinerary and expenses belonging to this trip & user
    const Itinerary = require('../models/Itinerary');
    const Expense = require('../models/Expense');
    await Promise.all([
      Itinerary.deleteMany({ tripId, userId }),
      Expense.deleteMany({ tripId, userId }),
    ]);
    return true;
  }
  return false;
};

module.exports = {
  createTrip,
  getUserTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  validateTripInput,
};
