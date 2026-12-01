const weatherService = require('../services/weatherService');

/**
 * Validates a date string in YYYY-MM-DD format.
 */
const isValidDateFormat = (dateStr) => {
  if (typeof dateStr !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const d = new Date(dateStr);
  return !isNaN(d.getTime());
};

/**
 * GET /api/weather
 * Query params: lat, lon, startDate, endDate
 */
const getWeather = async (req, res, next) => {
  try {
    const { lat, lon, startDate, endDate } = req.query;

    // 1. Latitude validation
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

    // 2. Longitude validation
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

    // 3. Start Date validation
    if (!startDate || typeof startDate !== 'string' || startDate.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Start date query parameter "startDate" is required.',
      });
    }
    const cleanStartDate = startDate.trim();
    if (!isValidDateFormat(cleanStartDate)) {
      return res.status(400).json({
        success: false,
        message: 'Start date must be in YYYY-MM-DD format.',
      });
    }

    // 4. End Date validation
    if (!endDate || typeof endDate !== 'string' || endDate.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'End date query parameter "endDate" is required.',
      });
    }
    const cleanEndDate = endDate.trim();
    if (!isValidDateFormat(cleanEndDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date must be in YYYY-MM-DD format.',
      });
    }

    // 5. Cross-date validation
    const startObj = new Date(cleanStartDate);
    const endObj = new Date(cleanEndDate);
    if (endObj < startObj) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be earlier than start date.',
      });
    }

    const weatherData = await weatherService.getWeatherForecast(
      parsedLat,
      parsedLon,
      cleanStartDate,
      cleanEndDate
    );

    return res.status(200).json({
      success: true,
      ...weatherData,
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
  getWeather,
};
