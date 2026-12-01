require('dotenv').config();
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Trip = require('../src/models/Trip');

const TEST_PORT = 5003;
const BASE_URL = `http://localhost:${TEST_PORT}`;

const timestamp = Date.now();
const userAData = {
  name: 'Phase 3 Tester A',
  email: `testerA_${timestamp}@tripmate.test`,
  password: 'PasswordUserA123!',
  currency: 'INR',
};

const userBData = {
  name: 'Phase 3 Tester B',
  email: `testerB_${timestamp}@tripmate.test`,
  password: 'PasswordUserB123!',
  currency: 'USD',
};

async function runPhase3Validation() {
  console.log('=== TRIPMATE PHASE 3 LIVE VALIDATION SUITE ===\n');

  // Verify Environment presence without logging secrets
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error('MONGO_URI or JWT_SECRET is missing in backend/.env');
  }

  // Connect to MongoDB Atlas
  console.log('Connecting to real MongoDB Atlas cluster...');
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

  let tokenA = '';
  let tokenB = '';
  let userAId = '';
  let userBId = '';
  let tripIdA = '';

  try {
    // ---------------------------------------------------------
    // Setup Temporary Users A and B
    // ---------------------------------------------------------
    const resRegA = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userAData),
    });
    const regDataA = await resRegA.json();
    tokenA = regDataA.token;
    userAId = regDataA.user._id;

    const resRegB = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userBData),
    });
    const regDataB = await resRegB.json();
    tokenB = regDataB.token;
    userBId = regDataB.user._id;

    console.log(`Setup: Temporary User A and User B registered successfully.\n`);

    // ---------------------------------------------------------
    // A. Authentication Checks
    // ---------------------------------------------------------
    console.log('--- A. Authentication Verification ---');
    const noAuthRes = await fetch(`${BASE_URL}/api/trips`);
    const noAuthData = await noAuthRes.json();
    if (noAuthRes.status === 401 && noAuthData.success === false) {
      console.log(`[A1. Request without JWT]: SUCCESS (HTTP 401 Unauthorized: "${noAuthData.message}")`);
    } else {
      throw new Error(`Expected 401 without JWT, got ${noAuthRes.status}`);
    }

    const badAuthRes = await fetch(`${BASE_URL}/api/trips`, {
      headers: { Authorization: 'Bearer bad.token.value' },
    });
    const badAuthData = await badAuthRes.json();
    if (badAuthRes.status === 401 && badAuthData.success === false) {
      console.log(`[A2. Request with invalid JWT]: SUCCESS (HTTP 401 Unauthorized: "${badAuthData.message}")\n`);
    } else {
      throw new Error(`Expected 401 with invalid JWT, got ${badAuthRes.status}`);
    }

    // ---------------------------------------------------------
    // B. Trip Creation & Validation Checks
    // ---------------------------------------------------------
    console.log('--- B. Create Trip & Input Validation Verification ---');

    // B1. Valid authenticated trip creation
    const validTripPayload = {
      destination: 'Kyoto, Japan',
      startDate: '2026-10-01',
      endDate: '2026-10-04',
      travelers: 2,
      currency: 'USD',
      budget: 1500,
      notes: 'Autumn visit to temples and gardens.',
    };

    const createRes = await fetch(`${BASE_URL}/api/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify(validTripPayload),
    });
    const createData = await createRes.json();
    if (createRes.status === 201 && createData.success && createData.trip && createData.trip._id) {
      tripIdA = createData.trip._id;
      console.log(`[B1. Valid Creation]: SUCCESS (HTTP 201 Created, Trip ID: ${tripIdA})`);
      console.log(`     Duration calculation: ${createData.trip.duration} days (Expected: 4 days)`);
      if (createData.trip.duration !== 4) {
        throw new Error(`Expected duration 4 days, got ${createData.trip.duration}`);
      }
    } else {
      throw new Error(`Failed to create valid trip: ${JSON.stringify(createData)}`);
    }

    // B2. Invalid destination (empty / missing)
    const badDestRes = await fetch(`${BASE_URL}/api/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        ...validTripPayload,
        destination: '   ',
      }),
    });
    const badDestData = await badDestRes.json();
    if (badDestRes.status === 400 && badDestData.success === false) {
      console.log(`[B2. Invalid Destination]: SUCCESS (HTTP 400 Bad Request: "${badDestData.message}")`);
    } else {
      throw new Error(`Expected 400 for empty destination, got ${badDestRes.status}`);
    }

    // B3. Invalid date range (endDate before startDate)
    const badDateRes = await fetch(`${BASE_URL}/api/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        ...validTripPayload,
        startDate: '2026-10-10',
        endDate: '2026-10-05',
      }),
    });
    const badDateData = await badDateRes.json();
    if (badDateRes.status === 400 && badDateData.success === false) {
      console.log(`[B3. Invalid Date Range]: SUCCESS (HTTP 400 Bad Request: "${badDateData.message}")`);
    } else {
      throw new Error(`Expected 400 for endDate < startDate, got ${badDateRes.status}`);
    }

    // B4. Travelers < 1 or non-integer
    const badTravelersRes = await fetch(`${BASE_URL}/api/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        ...validTripPayload,
        travelers: 0,
      }),
    });
    const badTravelersData = await badTravelersRes.json();
    if (badTravelersRes.status === 400 && badTravelersData.success === false) {
      console.log(`[B4. Travelers < 1]: SUCCESS (HTTP 400 Bad Request: "${badTravelersData.message}")`);
    } else {
      throw new Error(`Expected 400 for travelers < 1, got ${badTravelersRes.status}`);
    }

    // B5. Negative budget
    const badBudgetRes = await fetch(`${BASE_URL}/api/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        ...validTripPayload,
        budget: -250,
      }),
    });
    const badBudgetData = await badBudgetRes.json();
    if (badBudgetRes.status === 400 && badBudgetData.success === false) {
      console.log(`[B5. Negative Budget]: SUCCESS (HTTP 400 Bad Request: "${badBudgetData.message}")\n`);
    } else {
      throw new Error(`Expected 400 for negative budget, got ${badBudgetRes.status}`);
    }

    // ---------------------------------------------------------
    // C. Read Trips Checks
    // ---------------------------------------------------------
    console.log('--- C. Read Trips Verification ---');

    // C1. GET /api/trips for User A
    const listResA = await fetch(`${BASE_URL}/api/trips`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const listDataA = await listResA.json();
    if (listResA.status === 200 && listDataA.success && Array.isArray(listDataA.trips)) {
      console.log(`[C1. GET /api/trips for User A]: SUCCESS (Returned ${listDataA.count} trip(s))`);
      if (listDataA.count !== 1 || listDataA.trips[0]._id !== tripIdA) {
        throw new Error('User A trip list mismatch');
      }
    } else {
      throw new Error(`Failed to list trips for User A: ${JSON.stringify(listDataA)}`);
    }

    // C2. GET /api/trips for User B (must be empty array, zero trips)
    const listResB = await fetch(`${BASE_URL}/api/trips`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const listDataB = await listResB.json();
    if (listResB.status === 200 && listDataB.success && listDataB.count === 0 && listDataB.trips.length === 0) {
      console.log(`[C2. GET /api/trips for User B]: SUCCESS (Returned 0 trips, strict user isolation)`);
    } else {
      throw new Error(`Expected 0 trips for User B, got: ${JSON.stringify(listDataB)}`);
    }

    // C3. GET /api/trips/:id for own trip
    const getOwnRes = await fetch(`${BASE_URL}/api/trips/${tripIdA}`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const getOwnData = await getOwnRes.json();
    if (getOwnRes.status === 200 && getOwnData.success && getOwnData.trip._id === tripIdA) {
      console.log(`[C3. GET /api/trips/:id for own trip]: SUCCESS (Destination: "${getOwnData.trip.destination}", Duration: ${getOwnData.trip.duration} days)`);
    } else {
      throw new Error(`Failed to get own trip: ${JSON.stringify(getOwnData)}`);
    }

    // C4. GET non-existing trip ID
    const fakeId = new mongoose.Types.ObjectId();
    const notFoundRes = await fetch(`${BASE_URL}/api/trips/${fakeId}`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const notFoundData = await notFoundRes.json();
    if (notFoundRes.status === 404 && notFoundData.success === false) {
      console.log(`[C4. GET non-existent trip]: SUCCESS (HTTP 404 Not Found: "${notFoundData.message}")\n`);
    } else {
      throw new Error(`Expected 404 for non-existent trip, got ${notFoundRes.status}`);
    }

    // ---------------------------------------------------------
    // D. Update Trip Checks
    // ---------------------------------------------------------
    console.log('--- D. Update Trip Verification ---');

    // D1. Update own trip
    const updateRes = await fetch(`${BASE_URL}/api/trips/${tripIdA}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        budget: 1800,
        status: 'ongoing',
        notes: 'Updated autumn visit notes.',
      }),
    });
    const updateData = await updateRes.json();
    if (updateRes.status === 200 && updateData.success && updateData.trip.budget === 1800 && updateData.trip.status === 'ongoing') {
      console.log(`[D1. Update own trip]: SUCCESS (Budget updated to ${updateData.trip.budget}, status: ${updateData.trip.status})`);
    } else {
      throw new Error(`Failed to update own trip: ${JSON.stringify(updateData)}`);
    }

    // D2. Invalid update (e.g. negative budget)
    const badUpdateRes = await fetch(`${BASE_URL}/api/trips/${tripIdA}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ budget: -500 }),
    });
    const badUpdateData = await badUpdateRes.json();
    if (badUpdateRes.status === 400 && badUpdateData.success === false) {
      console.log(`[D2. Invalid update payload]: SUCCESS (HTTP 400 Bad Request: "${badUpdateData.message}")\n`);
    } else {
      throw new Error(`Expected 400 for invalid update, got ${badUpdateRes.status}`);
    }

    // ---------------------------------------------------------
    // E & F. User Isolation Checks (Cross-User Access Prevention)
    // ---------------------------------------------------------
    console.log('--- E & F. User Isolation & Cross-User Security ---');

    // F1. User B attempts to GET User A's trip -> MUST RETURN 404
    const crossGetRes = await fetch(`${BASE_URL}/api/trips/${tripIdA}`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const crossGetData = await crossGetRes.json();
    if (crossGetRes.status === 404 && crossGetData.success === false) {
      console.log(`[F1. User B GET User A trip]: SUCCESS (HTTP 404 Not Found - Never leaks existence)`);
    } else {
      throw new Error(`Security breach: User B accessed User A trip! Status: ${crossGetRes.status}`);
    }

    // F2. User B attempts to UPDATE User A's trip -> MUST RETURN 404
    const crossPutRes = await fetch(`${BASE_URL}/api/trips/${tripIdA}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({ destination: 'Hacked Destination' }),
    });
    const crossPutData = await crossPutRes.json();
    if (crossPutRes.status === 404 && crossPutData.success === false) {
      console.log(`[F2. User B PUT User A trip]: SUCCESS (HTTP 404 Not Found - Access denied)`);
    } else {
      throw new Error(`Security breach: User B updated User A trip! Status: ${crossPutRes.status}`);
    }

    // F3. User B attempts to DELETE User A's trip -> MUST RETURN 404
    const crossDelRes = await fetch(`${BASE_URL}/api/trips/${tripIdA}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const crossDelData = await crossDelRes.json();
    if (crossDelRes.status === 404 && crossDelData.success === false) {
      console.log(`[F3. User B DELETE User A trip]: SUCCESS (HTTP 404 Not Found - Deletion prevented)`);
    } else {
      throw new Error(`Security breach: User B deleted User A trip! Status: ${crossDelRes.status}`);
    }

    // ---------------------------------------------------------
    // G. Delete Own Trip Checks
    // ---------------------------------------------------------
    console.log('\n--- G. Delete Trip Verification ---');
    const deleteOwnRes = await fetch(`${BASE_URL}/api/trips/${tripIdA}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const deleteOwnData = await deleteOwnRes.json();
    if (deleteOwnRes.status === 200 && deleteOwnData.success) {
      console.log(`[G1. Delete own trip]: SUCCESS (HTTP 200 OK: "${deleteOwnData.message}")`);
    } else {
      throw new Error(`Failed to delete own trip: ${JSON.stringify(deleteOwnData)}`);
    }

    // G2. Verify trip is permanently removed
    const verifyDelRes = await fetch(`${BASE_URL}/api/trips/${tripIdA}`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    if (verifyDelRes.status === 404) {
      console.log(`[G2. Verify deleted trip is gone]: SUCCESS (HTTP 404 confirmed)\n`);
    } else {
      throw new Error(`Deleted trip still exists! Status: ${verifyDelRes.status}`);
    }

    console.log('✅ ALL PHASE 3 TRIP & USER ISOLATION VERIFICATIONS PASSED SUCCESSFULLY!');

  } finally {
    // ---------------------------------------------------------
    // Clean up temporary test data from MongoDB Atlas
    // ---------------------------------------------------------
    console.log('\nCleaning up temporary Phase 3 verification data from Atlas...');
    if (tripIdA) {
      await Trip.deleteMany({ _id: tripIdA });
    }
    if (userAId || userBId) {
      const delUsers = await User.deleteMany({
        _id: { $in: [userAId, userBId].filter(Boolean) },
      });
      console.log(`Cleanup complete: Removed ${delUsers.deletedCount} temporary test user(s) and test trip(s).`);
    }

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    server.close();
    console.log('Validation server closed cleanly.');
  }
}

runPhase3Validation().catch((err) => {
  console.error('Phase 3 Validation Error:', err.message);
  process.exit(1);
});
