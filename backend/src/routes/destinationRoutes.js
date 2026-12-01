const express = require('express');
const { search, getPlaces } = require('../controllers/destinationController');

const router = express.Router();

router.get('/search', search);
router.get('/places', getPlaces);

module.exports = router;
