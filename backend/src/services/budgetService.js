const mongoose = require('mongoose');
const Trip = require('../models/Trip');

/**
 * Known Indian states, union territories, and major travel destinations for domestic scope detection.
 */
const INDIAN_LOCATIONS = [
  'india', 'delhi', 'new delhi', 'mumbai', 'maharashtra', 'bangalore', 'bengaluru',
  'karnataka', 'goa', 'kerala', 'kochi', 'munnar', 'rajasthan', 'jaipur', 'udaipur',
  'jodhpur', 'jaisalmer', 'uttarakhand', 'rishikesh', 'haridwar', 'dehradun',
  'mussoorie', 'nainital', 'himachal', 'himachal pradesh', 'shimla', 'manali',
  'dharamshala', 'kullu', 'spiti', 'ladakh', 'leh', 'kashmir', 'srinagar',
  'gulmarg', 'tamil nadu', 'chennai', 'ooty', 'kodaikanal', 'madurai',
  'uttar pradesh', 'agra', 'varanasi', 'lucknow', 'west bengal', 'kolkata',
  'darjeeling', 'sikkim', 'gangtok', 'assam', 'guwahati', 'meghalaya', 'shillong',
  'punjab', 'amritsar', 'gujarat', 'ahmedabad', 'andhra pradesh', 'visakhapatnam',
  'telangana', 'hyderabad', 'odisha', 'puri', 'bhubaneswar', 'madhya pradesh',
  'bhopal', 'indore', 'andaman', 'port blair', 'hampi', 'pondicherry', 'puducherry'
];

/**
 * Check whether a destination string indicates an Indian destination.
 */
const isIndianDestination = (destinationStr = '') => {
  const normalized = destinationStr.toLowerCase();
  return INDIAN_LOCATIONS.some((loc) => normalized.includes(loc));
};

/**
 * Documented Per-Diem Heuristic Rates for Domestic Indian Travel (in INR per person per day).
 * IMPORTANT: These are planning assumptions only, NOT live quotations or market guarantees.
 */
const HEURISTIC_DAILY_RATES_INR = {
  budget: {
    accommodation: 800,
    food: 500,
    transport: 300,
    activities: 300,
    totalPerDay: 1900,
  },
  moderate: {
    accommodation: 1500,
    food: 1000,
    transport: 700,
    activities: 600,
    totalPerDay: 3800,
  },
  luxury: {
    accommodation: 3500,
    food: 2200,
    transport: 1500,
    activities: 1200,
    totalPerDay: 8400,
  },
};

/**
 * Generate transparent heuristic budget estimate for a Trip.
 *
 * @param {string} userId - Authenticated user ID
 * @param {string} tripId - Target Trip ID
 * @returns {Promise<Object>} Explainable estimate result
 */
const estimateTripBudget = async (userId, tripId) => {
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    const error = new Error('Invalid trip ID format.');
    error.statusCode = 404;
    throw error;
  }

  const trip = await Trip.findOne({ _id: tripId, userId });
  if (!trip) {
    const error = new Error('Trip not found.');
    error.statusCode = 404;
    throw error;
  }

  const duration = trip.duration || 1;
  const travelers = trip.travelers || 1;
  const destination = trip.destination;
  const tripCurrency = trip.currency || 'INR';

  // Check if destination is in India (Domestic calibration scope)
  const isDomestic = isIndianDestination(destination);

  if (!isDomestic) {
    return {
      classification: 'estimated',
      supported: false,
      destination,
      duration,
      travelers,
      tripCurrency,
      estimatedBudget: null,
      estimatedRange: null,
      message:
        'Budget estimation heuristic is currently calibrated for domestic destinations in India. International cost estimates are unavailable in this phase without live pricing data.',
      methodology: {
        basis: 'Indian Domestic Travel Per-Diem Model',
        scope: 'India Only',
        reason: 'International pricing varies widely by exchange rates and country-specific cost of living. Estimates are not fabricated.',
      },
    };
  }

  // Calculate domestic heuristic costs in INR
  const totalTravelerDays = duration * travelers;

  const minBudget = totalTravelerDays * HEURISTIC_DAILY_RATES_INR.budget.totalPerDay;
  const moderateBudget = totalTravelerDays * HEURISTIC_DAILY_RATES_INR.moderate.totalPerDay;
  const maxBudget = totalTravelerDays * HEURISTIC_DAILY_RATES_INR.luxury.totalPerDay;

  const categoryBreakdown = {
    accommodation: totalTravelerDays * HEURISTIC_DAILY_RATES_INR.moderate.accommodation,
    food: totalTravelerDays * HEURISTIC_DAILY_RATES_INR.moderate.food,
    transport: totalTravelerDays * HEURISTIC_DAILY_RATES_INR.moderate.transport,
    activities: totalTravelerDays * HEURISTIC_DAILY_RATES_INR.moderate.activities,
  };

  return {
    classification: 'estimated',
    supported: true,
    destination,
    currency: 'INR',
    tripCurrency,
    duration,
    travelers,
    totalTravelerDays,
    estimatedBudget: moderateBudget,
    estimatedRange: {
      minimum: minBudget,
      maximum: maxBudget,
    },
    breakdown: categoryBreakdown,
    methodology: {
      basis: 'Documented heuristic per-diem planning assumptions for Indian travel',
      tier: 'Moderate / Standard traveler profile',
      ratesPerTravelerPerDayINR: {
        accommodation: HEURISTIC_DAILY_RATES_INR.moderate.accommodation,
        food: HEURISTIC_DAILY_RATES_INR.moderate.food,
        transport: HEURISTIC_DAILY_RATES_INR.moderate.transport,
        activities: HEURISTIC_DAILY_RATES_INR.moderate.activities,
      },
      disclaimer:
        'This is a heuristic planning estimate, not a real-time quote or market guarantee. Actual costs depend on booking choices, seasonality, and personal preference.',
    },
  };
};

module.exports = {
  estimateTripBudget,
  isIndianDestination,
  HEURISTIC_DAILY_RATES_INR,
};
