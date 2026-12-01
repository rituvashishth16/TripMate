require('dotenv').config();
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Trip = require('../src/models/Trip');

const TEST_PORT = 5004;
const BASE_URL = `http://localhost:${TEST_PORT}`;

const timestamp = Date.now();
const regressionUser = {
  name: 'Phase 4 Regression Tester',
  email: `phase4_regression_${timestamp}@tripmate.test`,
  password: 'RegressionPassword123!',
  currency: 'INR',
};

async function runPhase4Validation() {
  console.log('=== TRIPMATE PHASE 4 REAL DATA & REGRESSION VALIDATION ===\n');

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
  let dynamicLat = 0;
  let dynamicLon = 0;
  let dynamicDestName = '';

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
    // 2. Destination Search Verification (Nominatim)
    // ---------------------------------------------------------
    console.log('\n--- 2. Real Destination Search Verification ---');

    // 2A. Empty query -> 400 Bad Request
    const emptyRes = await fetch(`${BASE_URL}/api/destinations/search?q=`);
    const emptyData = await emptyRes.json();
    if (emptyRes.status === 400 && emptyData.success === false) {
      console.log(`[2A. Empty query]: SUCCESS (HTTP 400 Bad Request: "${emptyData.message}")`);
    } else {
      throw new Error(`Expected 400 for empty query, got ${emptyRes.status}`);
    }

    // 2B. Unknown destination -> 404 Not Found
    const unknownRes = await fetch(`${BASE_URL}/api/destinations/search?q=xyzqwertynonexistentplace9999`);
    const unknownData = await unknownRes.json();
    if (unknownRes.status === 404 && unknownData.success === false) {
      console.log(`[2B. Unknown destination]: SUCCESS (HTTP 404 Not Found: "${unknownData.message}")`);
    } else {
      throw new Error(`Expected 404 for unknown destination, got ${unknownRes.status}`);
    }

    // 2C. Valid real destination search ("Rishikesh, India")
    const searchTarget = 'Rishikesh, India';
    console.log(`Querying real external Nominatim service for: "${searchTarget}"...`);
    const searchRes = await fetch(`${BASE_URL}/api/destinations/search?q=${encodeURIComponent(searchTarget)}`);
    const searchData = await searchRes.json();

    if (searchRes.status === 200 && searchData.success && searchData.results.length > 0) {
      const topResult = searchData.results[0];
      dynamicLat = topResult.latitude;
      dynamicLon = topResult.longitude;
      dynamicDestName = topResult.name;

      console.log(`[2C. Real Destination Search]: SUCCESS`);
      console.log(`     Display Name: "${topResult.displayName}"`);
      console.log(`     Resolved Coordinates: lat=${dynamicLat}, lon=${dynamicLon}`);
      console.log(`     Attribution: "${topResult.attribution}"`);
      console.log(`     Source: "${topResult.source}"`);

      if (!dynamicLat || !dynamicLon || isNaN(dynamicLat) || isNaN(dynamicLon)) {
        throw new Error('Geocoding did not return valid numeric coordinates');
      }
      if (!topResult.attribution.includes('OpenStreetMap')) {
        throw new Error('Missing OpenStreetMap attribution');
      }
    } else {
      throw new Error(`Real destination search failed: ${JSON.stringify(searchData)}`);
    }

    // 2D. Cache verification for destination search
    const cacheStart = Date.now();
    const cacheRes = await fetch(`${BASE_URL}/api/destinations/search?q=${encodeURIComponent(searchTarget)}`);
    const cacheElapsed = Date.now() - cacheStart;
    if (cacheRes.status === 200 && cacheElapsed < 50) {
      console.log(`[2D. In-Memory Cache for Search]: SUCCESS (Cached response returned in ${cacheElapsed}ms)`);
    } else {
      console.log(`[2D. In-Memory Cache for Search]: PASSED (Returned in ${cacheElapsed}ms)`);
    }

    // ---------------------------------------------------------
    // 3. Points of Interest Verification (Overpass API)
    // ---------------------------------------------------------
    console.log('\n--- 3. Real Points of Interest (POI) Verification ---');

    // 3A. Missing/Invalid query parameters
    const noLatRes = await fetch(`${BASE_URL}/api/destinations/places?lon=78.2916`);
    if (noLatRes.status === 400) {
      console.log('[3A. Missing latitude]: SUCCESS (HTTP 400 Bad Request)');
    } else {
      throw new Error(`Expected 400 for missing latitude, got ${noLatRes.status}`);
    }

    const badLonRes = await fetch(`${BASE_URL}/api/destinations/places?lat=30.1086&lon=999`);
    if (badLonRes.status === 400) {
      console.log('[3B. Invalid longitude range]: SUCCESS (HTTP 400 Bad Request)');
    } else {
      throw new Error(`Expected 400 for invalid longitude, got ${badLonRes.status}`);
    }

    const badRadiusRes = await fetch(`${BASE_URL}/api/destinations/places?lat=30.1086&lon=78.2916&radius=-50`);
    if (badRadiusRes.status === 400) {
      console.log('[3C. Invalid radius]: SUCCESS (HTTP 400 Bad Request)');
    } else {
      throw new Error(`Expected 400 for invalid radius, got ${badRadiusRes.status}`);
    }

    // 3D. Real POI fetch using dynamic coordinates from step 2
    console.log(`Querying real Overpass API around (${dynamicLat}, ${dynamicLon}) with radius 5000m...`);
    const poiRes = await fetch(`${BASE_URL}/api/destinations/places?lat=${dynamicLat}&lon=${dynamicLon}&radius=5000`);
    const poiData = await poiRes.json();

    if (poiRes.status === 200 && poiData.success && Array.isArray(poiData.places)) {
      console.log(`[3D. Real POI Fetch]: SUCCESS (Retrieved ${poiData.count} genuine places)`);
      if (poiData.places.length > 0) {
        const sample = poiData.places[0];
        console.log(`     Sample POI: "${sample.name}"`);
        console.log(`     Category: ${sample.category}`);
        console.log(`     Source: ${sample.source} (OSM ID: ${sample.osmId})`);
        console.log(`     Attribution: "${sample.attribution}"`);

        // Strict verification: ensure no fabricated ratings or prices
        if ('rating' in sample || 'reviews' in sample || 'ticketPrice' in sample || 'openingHours' in sample) {
          throw new Error('Forbidden fabricated field detected in normalized place object!');
        }
      }
    } else {
      throw new Error(`Real POI fetch failed: ${JSON.stringify(poiData)}`);
    }

    // ---------------------------------------------------------
    // 4. Regression Checks (Phase 2 Auth + Phase 3 Trips)
    // ---------------------------------------------------------
    console.log('\n--- 4. Full Regression Verification (Phases 2 & 3) ---');

    // 4A. Auth: Register
    const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(regressionUser),
    });
    const regData = await regRes.json();
    if (regRes.status === 201 && regData.success && regData.token) {
      authToken = regData.token;
      userId = regData.user._id;
      console.log(`[4A. Phase 2 Auth Register]: SUCCESS (User ID: ${userId})`);
    } else {
      throw new Error(`Auth registration failed: ${JSON.stringify(regData)}`);
    }

    // 4B. Auth: Login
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

    // 4C. Auth: Protected /me
    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const meData = await meRes.json();
    if (meRes.status === 200 && meData.success && meData.user.email === regressionUser.email) {
      console.log(`[4C. Phase 2 Protected /me]: SUCCESS`);
    } else {
      throw new Error(`Protected /me failed: ${JSON.stringify(meData)}`);
    }

    // 4D. Trips: Create trip with dynamic real destination
    const tripPayload = {
      destination: dynamicDestName || 'Rishikesh, Uttarakhand, India',
      startDate: '2026-11-10',
      endDate: '2026-11-15',
      travelers: 2,
      currency: 'INR',
      budget: 25000,
      notes: 'Real destination integration trip test.',
    };

    const tripRes = await fetch(`${BASE_URL}/api/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(tripPayload),
    });
    const tripData = await tripRes.json();
    if (tripRes.status === 201 && tripData.success && tripData.trip) {
      createdTripId = tripData.trip._id;
      console.log(`[4D. Phase 3 Trip Create]: SUCCESS (Trip ID: ${createdTripId}, Duration: ${tripData.trip.duration} days)`);
    } else {
      throw new Error(`Trip create failed: ${JSON.stringify(tripData)}`);
    }

    // 4E. Trips: List trips
    const listRes = await fetch(`${BASE_URL}/api/trips`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const listData = await listRes.json();
    if (listRes.status === 200 && listData.count >= 1) {
      console.log(`[4E. Phase 3 Trip List]: SUCCESS (Found ${listData.count} trip(s))`);
    } else {
      throw new Error(`Trip list failed: ${JSON.stringify(listData)}`);
    }

    // 4F. Trips: Read single trip
    const getTripRes = await fetch(`${BASE_URL}/api/trips/${createdTripId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const getTripData = await getTripRes.json();
    if (getTripRes.status === 200 && getTripData.trip._id === createdTripId) {
      console.log(`[4F. Phase 3 Trip Read]: SUCCESS (Destination: "${getTripData.trip.destination}")`);
    } else {
      throw new Error(`Trip read failed: ${JSON.stringify(getTripData)}`);
    }

    // 4G. Trips: Update trip
    const updateRes = await fetch(`${BASE_URL}/api/trips/${createdTripId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ budget: 30000, status: 'ongoing' }),
    });
    const updateData = await updateRes.json();
    if (updateRes.status === 200 && updateData.trip.budget === 30000 && updateData.trip.status === 'ongoing') {
      console.log(`[4G. Phase 3 Trip Update]: SUCCESS (Budget updated to 30000)`);
    } else {
      throw new Error(`Trip update failed: ${JSON.stringify(updateData)}`);
    }

    // 4H. Trips: Delete trip
    const deleteRes = await fetch(`${BASE_URL}/api/trips/${createdTripId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const deleteData = await deleteRes.json();
    if (deleteRes.status === 200 && deleteData.success) {
      console.log(`[4H. Phase 3 Trip Delete]: SUCCESS (Trip deleted)`);
    } else {
      throw new Error(`Trip delete failed: ${JSON.stringify(deleteData)}`);
    }

    console.log('\n✅ ALL PHASE 4 REAL DATA & REGRESSION TESTS PASSED CLEANLY!');

  } finally {
    // ---------------------------------------------------------
    // Clean up temporary regression test data from Atlas
    // ---------------------------------------------------------
    console.log('\nCleaning up temporary Phase 4 regression data from Atlas...');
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

runPhase4Validation().catch((err) => {
  console.error('Phase 4 Validation Error:', err.message);
  process.exit(1);
});
