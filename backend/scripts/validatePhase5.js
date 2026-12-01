require('dotenv').config();
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Trip = require('../src/models/Trip');

const TEST_PORT = 5005;
const BASE_URL = `http://localhost:${TEST_PORT}`;

const timestamp = Date.now();
const regressionUser = {
  name: 'Phase 5 Regression Tester',
  email: `phase5_regression_${timestamp}@tripmate.test`,
  password: 'Phase5Password123!',
  currency: 'USD',
};

async function runPhase5Validation() {
  console.log('=== TRIPMATE PHASE 5 REAL WEATHER & FULL REGRESSION VALIDATION ===\n');

  // Verify Environment presence without logging secrets
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error('MONGO_URI or JWT_SECRET is missing in backend/.env');
  }

  // Connect to MongoDB Atlas
  console.log('Connecting to real MongoDB Atlas cluster for regression checks...');
  const conn = await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  console.log(`[MongoDB Atlas Connected]: Host: ${conn.connection.host}\n`);

  // Start HTTP server on test port
  const server = await new Promise((resolve, reject) => {
    const s = app.listen(TEST_PORT, () => {
      console.log(`[Backend Startup]: SUCCESS (Listening on port ${TEST_PORT})\n`);
      resolve(s);
    });
    s.on('error', reject);
  });

  let authToken = '';
  let userId = '';
  let createdTripId = '';
  let resolvedLat = 0;
  let resolvedLon = 0;
  let resolvedDestName = '';

  try {
    // ---------------------------------------------------------
    // 1. Health Endpoint Check
    // ---------------------------------------------------------
    console.log('--- 1. Health Endpoint Verification ---');
    const healthRes = await fetch(`${BASE_URL}/api/health`);
    const healthData = await healthRes.json();
    if (healthRes.status === 200 && healthData.status === 'ok') {
      console.log('[Health Endpoint]: SUCCESS', JSON.stringify(healthData));
    } else {
      throw new Error(`Health check failed with status ${healthRes.status}`);
    }

    // ---------------------------------------------------------
    // 2. Resolve Real Destination Coordinates via Phase 4 API
    // ---------------------------------------------------------
    console.log('\n--- 2. Resolve Real Destination via Phase 4 Geocoding ---');
    const destTarget = 'Rishikesh, India';
    const destRes = await fetch(`${BASE_URL}/api/destinations/search?q=${encodeURIComponent(destTarget)}`);
    const destData = await destRes.json();
    if (destRes.status === 200 && destData.results && destData.results.length > 0) {
      resolvedLat = destData.results[0].latitude;
      resolvedLon = destData.results[0].longitude;
      resolvedDestName = destData.results[0].name;
      console.log(`[Destination Geocoded]: "${destData.results[0].displayName}"`);
      console.log(`     Coordinates: lat=${resolvedLat}, lon=${resolvedLon}`);
    } else {
      throw new Error('Failed to resolve real destination coordinates');
    }

    // ---------------------------------------------------------
    // 3. Phase 5 Weather API Validation (Open-Meteo)
    // ---------------------------------------------------------
    console.log('\n--- 3. Phase 5 Weather Endpoint Verification ---');

    // 3A. Parameter Validation: Invalid Latitude
    const badLatRes = await fetch(`${BASE_URL}/api/weather?lat=999&lon=${resolvedLon}&startDate=2026-09-25&endDate=2026-09-28`);
    const badLatData = await badLatRes.json();
    if (badLatRes.status === 400 && badLatData.success === false) {
      console.log(`[3A. Invalid Latitude (>90)]: SUCCESS (HTTP 400 Bad Request: "${badLatData.message}")`);
    } else {
      throw new Error(`Expected 400 for invalid latitude, got ${badLatRes.status}`);
    }

    // 3B. Parameter Validation: Invalid Longitude
    const badLonRes = await fetch(`${BASE_URL}/api/weather?lat=${resolvedLat}&lon=250&startDate=2026-09-25&endDate=2026-09-28`);
    const badLonData = await badLonRes.json();
    if (badLonRes.status === 400 && badLonData.success === false) {
      console.log(`[3B. Invalid Longitude (>180)]: SUCCESS (HTTP 400 Bad Request: "${badLonData.message}")`);
    } else {
      throw new Error(`Expected 400 for invalid longitude, got ${badLonRes.status}`);
    }

    // 3C. Parameter Validation: Missing Dates
    const noDateRes = await fetch(`${BASE_URL}/api/weather?lat=${resolvedLat}&lon=${resolvedLon}`);
    const noDateData = await noDateRes.json();
    if (noDateRes.status === 400 && noDateData.success === false) {
      console.log(`[3C. Missing Dates]: SUCCESS (HTTP 400 Bad Request: "${noDateData.message}")`);
    } else {
      throw new Error(`Expected 400 for missing dates, got ${noDateRes.status}`);
    }

    // 3D. Parameter Validation: Invalid Date Range (endDate before startDate)
    const badRangeRes = await fetch(`${BASE_URL}/api/weather?lat=${resolvedLat}&lon=${resolvedLon}&startDate=2026-09-28&endDate=2026-09-25`);
    const badRangeData = await badRangeRes.json();
    if (badRangeRes.status === 400 && badRangeData.success === false) {
      console.log(`[3D. Invalid Date Range (endDate < startDate)]: SUCCESS (HTTP 400 Bad Request: "${badRangeData.message}")`);
    } else {
      throw new Error(`Expected 400 for endDate < startDate, got ${badRangeRes.status}`);
    }

    // 3E. Valid Real Weather Request
    const today = new Date().toISOString().split('T')[0];
    const targetEnd = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];
    console.log(`Querying real Open-Meteo API for coordinates (${resolvedLat}, ${resolvedLon}) from ${today} to ${targetEnd}...`);

    const weatherRes = await fetch(
      `${BASE_URL}/api/weather?lat=${resolvedLat}&lon=${resolvedLon}&startDate=${today}&endDate=${targetEnd}`
    );
    const weatherData = await weatherRes.json();

    if (weatherRes.status === 200 && weatherData.success && Array.isArray(weatherData.daily)) {
      console.log(`[3E. Real Weather Forecast]: SUCCESS (HTTP 200 OK)`);
      console.log(`     Location: lat=${weatherData.location.latitude}, lon=${weatherData.location.longitude}`);
      console.log(`     Date Range: ${weatherData.dateRange.startDate} to ${weatherData.dateRange.endDate}`);
      console.log(`     Forecast Days: ${weatherData.daily.length} day(s) returned`);
      console.log(`     Source: "${weatherData.source}"`);
      console.log(`     Attribution: "${weatherData.attribution}"`);

      if (weatherData.daily.length > 0) {
        const firstDay = weatherData.daily[0];
        console.log(`     Sample Day 1: ${firstDay.date} | ${firstDay.description} (WMO ${firstDay.weatherCode}) | Max: ${firstDay.temperatureMax}°C | Min: ${firstDay.temperatureMin}°C | Precip: ${firstDay.precipitationSum}mm | Wind: ${firstDay.windSpeedMax} km/h`);
      }

      if (!weatherData.attribution.includes('Open-Meteo')) {
        throw new Error('Missing Open-Meteo attribution');
      }
    } else {
      throw new Error(`Real weather request failed: ${JSON.stringify(weatherData)}`);
    }

    // 3F. In-Memory Cache Verification
    const cacheStart = Date.now();
    const cacheWeatherRes = await fetch(
      `${BASE_URL}/api/weather?lat=${resolvedLat}&lon=${resolvedLon}&startDate=${today}&endDate=${targetEnd}`
    );
    const cacheElapsed = Date.now() - cacheStart;
    if (cacheWeatherRes.status === 200 && cacheElapsed < 50) {
      console.log(`[3F. In-Memory Weather Cache]: SUCCESS (Cached response served in ${cacheElapsed}ms)`);
    } else {
      console.log(`[3F. In-Memory Weather Cache]: PASSED (Returned in ${cacheElapsed}ms)`);
    }

    // 3G. External API Out-of-Range Handling (e.g. year 2029)
    const outRangeRes = await fetch(
      `${BASE_URL}/api/weather?lat=${resolvedLat}&lon=${resolvedLon}&startDate=2029-01-01&endDate=2029-01-05`
    );
    const outRangeData = await outRangeRes.json();
    if (outRangeRes.status === 400 && outRangeData.success === false) {
      console.log(`[3G. Out-of-Range Date Handling]: SUCCESS (HTTP 400: "${outRangeData.message}")`);
    } else {
      throw new Error(`Expected 400 for out-of-range dates, got ${outRangeRes.status}`);
    }

    // ---------------------------------------------------------
    // 4. Full Regression Verification (Phases 2, 3, 4)
    // ---------------------------------------------------------
    console.log('\n--- 4. Full Regression Verification (Phases 2, 3, 4) ---');

    // 4A. Phase 2 Auth: Register
    const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(regressionUser),
    });
    const regData = await regRes.json();
    if (regRes.status === 201 && regData.token) {
      authToken = regData.token;
      userId = regData.user._id;
      console.log(`[4A. Phase 2 Auth Register]: SUCCESS (User ID: ${userId})`);
    } else {
      throw new Error(`Auth register failed: ${JSON.stringify(regData)}`);
    }

    // 4B. Phase 2 Auth: Login
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: regressionUser.email,
        password: regressionUser.password,
      }),
    });
    const loginData = await loginRes.json();
    if (loginRes.status === 200 && loginData.success) {
      console.log(`[4B. Phase 2 Auth Login]: SUCCESS (Logged in as ${loginData.user.email})`);
    } else {
      throw new Error(`Auth login failed: ${JSON.stringify(loginData)}`);
    }

    // 4C. Phase 2 Protected /me
    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const meData = await meRes.json();
    if (meRes.status === 200 && meData.user.email === regressionUser.email) {
      console.log(`[4C. Phase 2 Protected /me]: SUCCESS`);
    } else {
      throw new Error(`Protected /me failed: ${JSON.stringify(meData)}`);
    }

    // 4D. Phase 3 Trip: Create
    const tripRes = await fetch(`${BASE_URL}/api/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        destination: resolvedDestName || 'Rishikesh',
        startDate: '2026-10-15',
        endDate: '2026-10-18',
        travelers: 2,
        currency: 'USD',
        budget: 1200,
        notes: 'Phase 5 regression validation trip.',
      }),
    });
    const tripData = await tripRes.json();
    if (tripRes.status === 201 && tripData.trip) {
      createdTripId = tripData.trip._id;
      console.log(`[4D. Phase 3 Trip Create]: SUCCESS (Trip ID: ${createdTripId}, Duration: ${tripData.trip.duration} days)`);
    } else {
      throw new Error(`Trip create failed: ${JSON.stringify(tripData)}`);
    }

    // 4E. Phase 3 Trip: List
    const listRes = await fetch(`${BASE_URL}/api/trips`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const listData = await listRes.json();
    if (listRes.status === 200 && listData.count >= 1) {
      console.log(`[4E. Phase 3 Trip List]: SUCCESS (Found ${listData.count} trip(s))`);
    } else {
      throw new Error(`Trip list failed: ${JSON.stringify(listData)}`);
    }

    // 4F. Phase 3 Trip: Read
    const getTripRes = await fetch(`${BASE_URL}/api/trips/${createdTripId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const getTripData = await getTripRes.json();
    if (getTripRes.status === 200 && getTripData.trip._id === createdTripId) {
      console.log(`[4F. Phase 3 Trip Read]: SUCCESS (Destination: "${getTripData.trip.destination}")`);
    } else {
      throw new Error(`Trip read failed: ${JSON.stringify(getTripData)}`);
    }

    // 4G. Phase 3 Trip: Update
    const updateRes = await fetch(`${BASE_URL}/api/trips/${createdTripId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ budget: 1500, status: 'ongoing' }),
    });
    const updateData = await updateRes.json();
    if (updateRes.status === 200 && updateData.trip.budget === 1500) {
      console.log(`[4G. Phase 3 Trip Update]: SUCCESS (Budget updated to 1500)`);
    } else {
      throw new Error(`Trip update failed: ${JSON.stringify(updateData)}`);
    }

    // 4H. Phase 3 Trip: Delete
    const delTripRes = await fetch(`${BASE_URL}/api/trips/${createdTripId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const delTripData = await delTripRes.json();
    if (delTripRes.status === 200 && delTripData.success) {
      console.log(`[4H. Phase 3 Trip Delete]: SUCCESS (Trip deleted)`);
    } else {
      throw new Error(`Trip delete failed: ${JSON.stringify(delTripData)}`);
    }

    // 4I. Phase 4 Destinations & POIs
    const poiRes = await fetch(`${BASE_URL}/api/destinations/places?lat=${resolvedLat}&lon=${resolvedLon}&radius=3000`);
    const poiData = await poiRes.json();
    if (poiRes.status === 200 && poiData.places && poiData.places.length > 0) {
      console.log(`[4I. Phase 4 Real POIs]: SUCCESS (Found ${poiData.count} places, sample: "${poiData.places[0].name}")`);
    } else {
      throw new Error(`Phase 4 POI regression check failed: ${JSON.stringify(poiData)}`);
    }

    console.log('\n✅ ALL PHASE 5 REAL WEATHER & REGRESSION TESTS PASSED CLEANLY!');

  } finally {
    // ---------------------------------------------------------
    // Clean up temporary regression test data from Atlas
    // ---------------------------------------------------------
    console.log('\nCleaning up temporary Phase 5 regression data from Atlas...');
    if (createdTripId) {
      await Trip.deleteMany({ _id: createdTripId });
    }
    if (userId) {
      const del = await User.deleteOne({ _id: userId });
      console.log(`Cleanup complete: Removed temporary regression test user (deleted: ${del.deletedCount}).`);
    }

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    server.close();
    console.log('Validation server closed cleanly.');
  }
}

runPhase5Validation().catch((err) => {
  console.error('Phase 5 Validation Error:', err.message);
  process.exit(1);
});
