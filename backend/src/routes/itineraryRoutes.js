const express = require('express');
const {
  generateItinerary,
  getItinerary,
  deleteItinerary,
} = require('../controllers/itineraryController');
const authenticate = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

// Require authentication for all itinerary endpoints
router.use(authenticate);

// POST /api/trips/:tripId/itinerary/generate
router.post('/generate', generateItinerary);

// GET & DELETE /api/trips/:tripId/itinerary
router.route('/')
  .get(getItinerary)
  .delete(deleteItinerary);

module.exports = router;
