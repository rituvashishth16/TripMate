const destinationService = require('../services/destinationService');

/**
 * GET /api/destinations/search?q=<destination>
 * Geocode real destination queries using Nominatim.
 */
const search = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q || typeof q !== 'string' || q.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Query parameter "q" is required and cannot be empty.',
      });
    }

    const results = await destinationService.searchDestinations(q.trim());

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found.',
        results: [],
      });
    }

    return res.status(200).json({
      success: true,
      count: results.length,
      attribution: destinationService.OSM_ATTRIBUTION,
      results,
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
 * GET /api/destinations/places?lat=<latitude>&lon=<longitude>&radius=<meters>
 * Retrieve genuine POIs around coordinates from Overpass API.
 */
const getPlaces = async (req, res, next) => {
  try {
    const { lat, lon, radius } = req.query;

    // Validate latitude
    if (lat === undefined || lat === null || lat.toString().trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Latitude query parameter "lat" is required.',
      });
    }
    const parsedLat = parseFloat(lat);
    if (isNaN(parsedLat) || parsedLat < -90 || parsedLat > 90) {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude between -90 and 90 is required.',
      });
    }

    // Validate longitude
    if (lon === undefined || lon === null || lon.toString().trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Longitude query parameter "lon" is required.',
      });
    }
    const parsedLon = parseFloat(lon);
    if (isNaN(parsedLon) || parsedLon < -180 || parsedLon > 180) {
      return res.status(400).json({
        success: false,
        message: 'Valid longitude between -180 and 180 is required.',
      });
    }

    // Validate radius (optional, default 5000m, max 50000m)
    let parsedRadius = 5000;
    if (radius !== undefined && radius !== null && radius.toString().trim() !== '') {
      parsedRadius = parseInt(radius, 10);
      if (isNaN(parsedRadius) || parsedRadius <= 0 || parsedRadius > 50000) {
        return res.status(400).json({
          success: false,
          message: 'Radius must be a positive integer up to 50000 meters.',
        });
      }
    }

    const { places, cached, stale } = await destinationService.getNearbyPlacesWithMeta(
      parsedLat,
      parsedLon,
      parsedRadius
    );

    return res.status(200).json({
      success: true,
      count: places.length,
      cached,
      stale,
      attribution: destinationService.OSM_ATTRIBUTION,
      places,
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
  search,
  getPlaces,
};
