const express = require('express');
const {
  createTrip,
  getUserTrips,
  getTripById,
  updateTrip,
  deleteTrip,
} = require('../controllers/tripController');
const itineraryRoutes = require('./itineraryRoutes');
const expenseRoutes = require('./expenseRoutes');
const budgetRoutes = require('./budgetRoutes');
const authenticate = require('../middleware/auth');

const router = express.Router();

// Enforce JWT authentication on all trip operations
router.use(authenticate);

// Nested routes for a specific trip
router.use('/:tripId/itinerary', itineraryRoutes);
router.use('/:tripId/expenses', expenseRoutes);
router.use('/:tripId/budget-estimate', budgetRoutes);

router.route('/')
  .post(createTrip)
  .get(getUserTrips);

router.route('/:id')
  .get(getTripById)
  .put(updateTrip)
  .delete(deleteTrip);

module.exports = router;
