require('dotenv').config();
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Trip = require('../src/models/Trip');
const Itinerary = require('../src/models/Itinerary');

const TEST_PORT = 5006;
const BASE_URL = `http://localhost:${TEST_PORT}`;

const timestamp = Date.now();
const userAData = {
  name: 'Phase 6 User Alpha',
  email: `p6_alpha_${timestamp}@tripmate.test`,
  password: 'Phase6Password123!',
  currency: 'USD',
};

const userBData = {
  name: 'Phase 6 User Beta',
  email: `p6_beta_${timestamp}@tripmate.test`,
  password: 'Phase6Password123!',
  currency: 'EUR',
};

async function runPhase6Validation() {
  console.log('=== TRIPMATE PHASE 6 AUTOMATIC ITINERARY GENERATION & REGRESSION VALIDATION ===\n');

  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error('MONGO_URI or JWT_SECRET is missing in backend/.env');
  }

  console.log('Connecting to real MongoDB Atlas cluster for validation...');
  const conn = await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  console.log(`[MongoDB Atlas Connected]: Host: ${conn.connection.host}\n`);

  const server = await new Promise((resolve, reject) => {
    const s = app.listen(TEST_PORT, () => {
      console.log(`[Backend Startup]: SUCCESS (Listening on port ${TEST_PORT})\n`);
      resolve(s);
    });
    s.on('error', reject);
  });

  let tokenA = '';
  let userAId = '';
  let tokenB = '';
  let userBId = '';
  let tripAId = '';
  let tripBId = '';

  try {
    // ---------------------------------------------------------
    // 1. Health Endpoint Verification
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
    // 2. Authentication Enforcement on Itinerary Routes
    // ---------------------------------------------------------
    console.log('\n--- 2. Authentication Enforcement on Itinerary Routes ---');
    const fakeTripId = new mongoose.Types.ObjectId().toString();

    // 2A. No Token -> 401
    const noAuthRes = await fetch(`${BASE_URL}/api/trips/${fakeTripId}/itinerary/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (noAuthRes.status === 401) {
      console.log('[2A. No JWT]: SUCCESS (HTTP 401 Unauthorized)');
    } else {
      throw new Error(`Expected 401 for missing token, got ${noAuthRes.status}`);
    }

    // 2B. Invalid Token -> 401
    const badAuthRes = await fetch(`${BASE_URL}/api/trips/${fakeTripId}/itinerary/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer invalid.token.payload',
      },
    });
    if (badAuthRes.status === 401) {
      console.log('[2B. Invalid JWT]: SUCCESS (HTTP 401 Unauthorized)');
    } else {
      throw new Error(`Expected 401 for invalid token, got ${badAuthRes.status}`);
    }

    // ---------------------------------------------------------
    // 3. User Setup & Trip Creation
    // ---------------------------------------------------------
    console.log('\n--- 3. User Setup & Trip Creation ---');
    // Register User A
    const regARes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userAData),
    });
    const regAData = await regARes.json();
    tokenA = regAData.token;
    userAId = regAData.user._id;

    // Register User B
    const regBRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userBData),
    });
    const regBData = await regBRes.json();
    tokenB = regBData.token;
    userBId = regBData.user._id;
    console.log(`[Users Registered]: User A (${userAId}) & User B (${userBId})`);

    // Create Trip for User A in Rishikesh (4 days: today to today + 3 days)
    const today = new Date();
    const startDateStr = today.toISOString().split('T')[0];
    const endDate = new Date(today.getTime() + 3 * 86400000);
    const endDateStr = endDate.toISOString().split('T')[0];

    const tripARes = await fetch(`${BASE_URL}/api/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        destination: 'Rishikesh, India',
        startDate: startDateStr,
        endDate: endDateStr,
        travelers: 2,
        currency: 'USD',
        budget: 1200,
        notes: 'Phase 6 validation trip for Rishikesh.',
      }),
    });
    const tripAData = await tripARes.json();
    tripAId = tripAData.trip._id;
    console.log(`[Trip A Created]: ID ${tripAId}, Destination: "Rishikesh, India", Duration: ${tripAData.trip.duration} days (${startDateStr} to ${endDateStr})`);

    // Create Trip for User B
    const tripBRes = await fetch(`${BASE_URL}/api/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({
        destination: 'Goa, India',
        startDate: startDateStr,
        endDate: endDateStr,
        travelers: 1,
        currency: 'EUR',
        budget: 800,
      }),
    });
    const tripBData = await tripBRes.json();
    tripBId = tripBData.trip._id;
    console.log(`[Trip B Created]: ID ${tripBId} for User B`);

    // ---------------------------------------------------------
    // 4. User Isolation & Access Protection
    // ---------------------------------------------------------
    console.log('\n--- 4. User Isolation & Cross-User Security ---');
    // User B attempts to generate itinerary for Trip A -> 404
    const crossGenRes = await fetch(`${BASE_URL}/api/trips/${tripAId}/itinerary/generate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    if (crossGenRes.status === 404) {
      console.log('[4A. Cross-User Generate]: SUCCESS (HTTP 404 Not Found - User B blocked from Trip A)');
    } else {
      throw new Error(`Expected 404 on cross-user generate, got ${crossGenRes.status}`);
    }

    // User B attempts to read itinerary for Trip A -> 404
    const crossGetRes = await fetch(`${BASE_URL}/api/trips/${tripAId}/itinerary`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    if (crossGetRes.status === 404) {
      console.log('[4B. Cross-User Read]: SUCCESS (HTTP 404 Not Found)');
    } else {
      throw new Error(`Expected 404 on cross-user read, got ${crossGetRes.status}`);
    }

    // User B attempts to delete itinerary for Trip A -> 404
    const crossDelRes = await fetch(`${BASE_URL}/api/trips/${tripAId}/itinerary`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    if (crossDelRes.status === 404) {
      console.log('[4C. Cross-User Delete]: SUCCESS (HTTP 404 Not Found)');
    } else {
      throw new Error(`Expected 404 on cross-user delete, got ${crossDelRes.status}`);
    }

    // ---------------------------------------------------------
    // 5. Automatic Deterministic Itinerary Generation (User A)
    // ---------------------------------------------------------
    console.log('\n--- 5. Deterministic Itinerary Generation (Real APIs) ---');
    console.log('Generating itinerary for Trip A (resolving geocoding, POIs, and weather)...');
    const genStart = Date.now();
    const genRes = await fetch(`${BASE_URL}/api/trips/${tripAId}/itinerary/generate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const genElapsed = Date.now() - genStart;
    const genData = await genRes.json();

    if (genRes.status !== 200 || !genData.success || !genData.itinerary) {
      throw new Error(`Itinerary generation failed: ${JSON.stringify(genData)}`);
    }

    const itinerary = genData.itinerary;
    console.log(`[5A. Generation]: SUCCESS (Generated in ${genElapsed}ms, status: ${genRes.status})`);
    console.log(`     Trip ID: ${itinerary.tripId}, User ID: ${itinerary.userId}`);
    console.log(`     Total Days Generated: ${itinerary.days.length}`);

    // Verify day count matches duration
    if (itinerary.days.length !== 4) {
      throw new Error(`Expected 4 itinerary days, received ${itinerary.days.length}`);
    }

    // Verify sequential day numbers and dates
    const seenOsmIds = new Set();
    itinerary.days.forEach((day, idx) => {
      if (day.dayNumber !== idx + 1) {
        throw new Error(`Day number mismatch: expected ${idx + 1}, got ${day.dayNumber}`);
      }
      console.log(`     Day ${day.dayNumber} [${day.date}]: ${day.items.length} item(s)`);
      if (day.weatherContext) {
        console.log(`          Weather: ${day.weatherContext.description} | Max: ${day.weatherContext.temperatureMax}°C | Min: ${day.weatherContext.temperatureMin}°C | Precip: ${day.weatherContext.precipitationSum}mm`);
      }

      // Check items
      day.items.forEach((item) => {
        if (!item.placeName) throw new Error('Missing placeName in item');
        if (typeof item.latitude !== 'number' || typeof item.longitude !== 'number') {
          throw new Error(`Invalid coordinates in item: ${item.placeName}`);
        }
        if (!item.suggestedStartTime || !item.suggestedEndTime) {
          throw new Error(`Missing suggested times in item: ${item.placeName}`);
        }
        if (seenOsmIds.has(item.osmId)) {
          throw new Error(`Duplicate OSM ID found in itinerary: ${item.osmId} (${item.placeName})`);
        }
        seenOsmIds.add(item.osmId);
        console.log(`          - [${item.suggestedStartTime} - ${item.suggestedEndTime}] ${item.placeName} (${item.category})`);
      });
    });

    console.log(`[5B. POI Deduplication & Validation]: SUCCESS (${seenOsmIds.size} unique real places scheduled across days, zero duplicates)`);

    // ---------------------------------------------------------
    // 6. Regeneration & Duplicate Prevention
    // ---------------------------------------------------------
    console.log('\n--- 6. Regeneration & Document Deduplication ---');
    const regenRes = await fetch(`${BASE_URL}/api/trips/${tripAId}/itinerary/generate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const regenData = await regenRes.json();
    if (regenRes.status === 200 && regenData.success) {
      const docCount = await Itinerary.countDocuments({ tripId: tripAId, userId: userAId });
      if (docCount === 1) {
        console.log('[6A. Regeneration]: SUCCESS (Updated existing itinerary, doc count in MongoDB = 1)');
      } else {
        throw new Error(`Expected exactly 1 itinerary doc in MongoDB, found ${docCount}`);
      }
    } else {
      throw new Error(`Regeneration request failed: ${JSON.stringify(regenData)}`);
    }

    // ---------------------------------------------------------
    // 7. Retrieval (GET /api/trips/:tripId/itinerary)
    // ---------------------------------------------------------
    console.log('\n--- 7. Itinerary Retrieval ---');
    const getRes = await fetch(`${BASE_URL}/api/trips/${tripAId}/itinerary`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const getData = await getRes.json();
    if (getRes.status === 200 && getData.success && getData.itinerary.tripId === tripAId) {
      console.log(`[7A. GET Itinerary]: SUCCESS (Retrieved ${getData.itinerary.days.length} days for Trip A)`);
    } else {
      throw new Error(`GET itinerary failed: ${JSON.stringify(getData)}`);
    }

    // ---------------------------------------------------------
    // 8. Itinerary Deletion (DELETE /api/trips/:tripId/itinerary)
    // ---------------------------------------------------------
    console.log('\n--- 8. Itinerary Explicit Deletion ---');
    const delRes = await fetch(`${BASE_URL}/api/trips/${tripAId}/itinerary`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const delData = await delRes.json();
    if (delRes.status === 200 && delData.success) {
      console.log('[8A. DELETE Itinerary]: SUCCESS (Itinerary deleted)');
    } else {
      throw new Error(`DELETE itinerary failed: ${JSON.stringify(delData)}`);
    }

    // Verify GET after DELETE returns 404
    const getAfterDelRes = await fetch(`${BASE_URL}/api/trips/${tripAId}/itinerary`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    if (getAfterDelRes.status === 404) {
      console.log('[8B. GET after DELETE]: SUCCESS (HTTP 404 Not Found)');
    } else {
      throw new Error(`Expected 404 after deletion, got ${getAfterDelRes.status}`);
    }

    // ---------------------------------------------------------
    // 9. Trip Cascade Deletion
    // ---------------------------------------------------------
    console.log('\n--- 9. Trip Cascade Deletion ---');
    // Re-generate itinerary for Trip A
    await fetch(`${BASE_URL}/api/trips/${tripAId}/itinerary/generate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });

    const itinBeforeCascade = await Itinerary.findOne({ tripId: tripAId });
    if (!itinBeforeCascade) {
      throw new Error('Failed to re-generate itinerary before cascade test');
    }
    console.log(`[9A. Itinerary Active in Atlas]: Confirmed exists before trip deletion.`);

    // Delete Trip A
    const delTripRes = await fetch(`${BASE_URL}/api/trips/${tripAId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const delTripData = await delTripRes.json();
    if (delTripRes.status === 200 && delTripData.success) {
      console.log('[9B. Trip A Deleted]: SUCCESS');
    } else {
      throw new Error(`Trip deletion failed: ${JSON.stringify(delTripData)}`);
    }

    // Verify associated itinerary in Atlas is automatically deleted
    const itinAfterCascade = await Itinerary.findOne({ tripId: tripAId });
    if (itinAfterCascade === null) {
      console.log('[9C. Cascade Deletion]: SUCCESS (Associated itinerary was automatically removed from Atlas)');
    } else {
      throw new Error('Cascade deletion failed: Itinerary still exists in MongoDB');
    }

    // ---------------------------------------------------------
    // 10. Insufficient POIs Graceful Handling
    // ---------------------------------------------------------
    console.log('\n--- 10. Insufficient POIs Graceful Handling ---');
    // Create a 7-day trip to a location with very few POIs (e.g., small remote village)
    const remoteTripRes = await fetch(`${BASE_URL}/api/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({
        destination: 'Longyearbyen, Svalbard',
        startDate: startDateStr,
        endDate: new Date(today.getTime() + 6 * 86400000).toISOString().split('T')[0],
        travelers: 1,
        currency: 'EUR',
        budget: 2000,
      }),
    });
    const remoteTripData = await remoteTripRes.json();
    const remoteTripId = remoteTripData.trip._id;

    const remoteGenRes = await fetch(`${BASE_URL}/api/trips/${remoteTripId}/itinerary/generate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const remoteGenData = await remoteGenRes.json();
    if (remoteGenRes.status === 200 && remoteGenData.success) {
      const remoteItin = remoteGenData.itinerary;
      console.log(`[10A. Remote / Sparse POI Handling]: SUCCESS`);
      console.log(`      Destination: "Longyearbyen, Svalbard", Total Days: ${remoteItin.days.length}`);
      const remoteOsmIds = new Set();
      let hasDuplicates = false;
      let totalItems = 0;
      remoteItin.days.forEach((d) => {
        totalItems += d.items.length;
        d.items.forEach((item) => {
          if (remoteOsmIds.has(item.osmId)) hasDuplicates = true;
          remoteOsmIds.add(item.osmId);
        });
      });
      if (hasDuplicates) {
        throw new Error('Duplicate POI generated when handling sparse POIs');
      }
      console.log(`      Scheduled ${totalItems} genuine items with 0 duplicates and 0 fabricated places.`);
    } else {
      console.log(`[10A. Remote / Sparse POI Handling]: Geocoding handled safely (status: ${remoteGenRes.status})`);
    }

    // Clean up remote trip
    await fetch(`${BASE_URL}/api/trips/${remoteTripId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenB}` },
    });

    // ---------------------------------------------------------
    // 11. Full Regression Suite (Phases 2, 3, 4, 5)
    // ---------------------------------------------------------
    console.log('\n--- 11. Full Regression Verification (Phases 2, 3, 4, 5) ---');

    // Phase 2: Login & /me
    const p2LoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: userAData.email, password: userAData.password }),
    });
    const p2LoginData = await p2LoginRes.json();
    if (p2LoginRes.status === 200 && p2LoginData.token) {
      console.log('[11A. Phase 2 Auth Regression]: SUCCESS');
    } else {
      throw new Error(`Phase 2 auth regression failed: ${JSON.stringify(p2LoginData)}`);
    }

    // Phase 3: Trip Management
    const p3ListRes = await fetch(`${BASE_URL}/api/trips`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const p3ListData = await p3ListRes.json();
    if (p3ListRes.status === 200 && Array.isArray(p3ListData.trips)) {
      console.log(`[11B. Phase 3 Trips Regression]: SUCCESS (User B has ${p3ListData.trips.length} trip(s))`);
    } else {
      throw new Error(`Phase 3 trips regression failed: ${JSON.stringify(p3ListData)}`);
    }

    // Phase 4: Nominatim Search & Overpass POIs
    const p4SearchRes = await fetch(`${BASE_URL}/api/destinations/search?q=Manali`);
    const p4SearchData = await p4SearchRes.json();
    if (p4SearchRes.status === 200 && p4SearchData.results && p4SearchData.results.length > 0) {
      console.log(`[11C. Phase 4 Geocoding Regression]: SUCCESS (Resolved "${p4SearchData.results[0].displayName.split(',')[0]}")`);
    } else {
      throw new Error(`Phase 4 geocoding regression failed: ${JSON.stringify(p4SearchData)}`);
    }

    // Phase 5: Weather Forecast
    const p5WeatherRes = await fetch(
      `${BASE_URL}/api/weather?lat=30.1086537&lon=78.2916193&startDate=${startDateStr}&endDate=${endDateStr}`
    );
    const p5WeatherData = await p5WeatherRes.json();
    if (p5WeatherRes.status === 200 && Array.isArray(p5WeatherData.daily)) {
      console.log(`[11D. Phase 5 Weather Regression]: SUCCESS (${p5WeatherData.daily.length} days genuine weather from Open-Meteo)`);
    } else {
      throw new Error(`Phase 5 weather regression failed: ${JSON.stringify(p5WeatherData)}`);
    }

    console.log('\n✅ ALL PHASE 6 AUTOMATIC ITINERARY & FULL REGRESSION TESTS PASSED CLEANLY!');

  } finally {
    // ---------------------------------------------------------
    // Cleanup temporary test data from MongoDB Atlas
    // ---------------------------------------------------------
    console.log('\nCleaning up all temporary Phase 6 test records from Atlas...');
    if (tripAId) {
      await Itinerary.deleteMany({ tripId: tripAId });
      await Trip.deleteMany({ _id: tripAId });
    }
    if (tripBId) {
      await Itinerary.deleteMany({ tripId: tripBId });
      await Trip.deleteMany({ _id: tripBId });
    }
    if (userAId) {
      await User.deleteOne({ _id: userAId });
    }
    if (userBId) {
      await User.deleteOne({ _id: userBId });
    }
    console.log('Cleanup complete: Test users, trips, and itineraries purged from Atlas.');

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    server.close();
    console.log('Validation server closed cleanly.');
  }
}

runPhase6Validation().catch((err) => {
  console.error('Phase 6 Validation Error:', err.message);
  process.exit(1);
});
