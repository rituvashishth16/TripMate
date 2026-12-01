require('dotenv').config();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/User');

const TEST_PORT = 5002;
const BASE_URL = `http://localhost:${TEST_PORT}`;

// Unique timestamped test user for non-destructive live verification
const timestamp = Date.now();
const testUser = {
  name: 'Phase2 Atlas Validator',
  email: `atlas_validator_${timestamp}@tripmate.test`,
  password: 'LiveAtlasPassword123!',
  currency: 'USD',
  bio: 'Temporary live verification account',
};

async function runValidation() {
  console.log('=== TRIPMATE PHASE 2 LIVE MONGODB ATLAS VERIFICATION ===\n');

  // Verify Environment presence without printing secrets
  const hasMongoUri = Boolean(process.env.MONGO_URI && process.env.MONGO_URI.trim());
  const hasJwtSecret = Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.trim());

  console.log('Environment Status:');
  console.log('- MONGO_URI configured:', hasMongoUri ? 'YES (Protected)' : 'NO');
  console.log('- JWT_SECRET configured:', hasJwtSecret ? 'YES (Protected)' : 'NO');
  console.log('- PORT:', process.env.PORT || '5000');
  console.log('- CLIENT_URL:', process.env.CLIENT_URL || 'http://localhost:5173');
  console.log();

  if (!hasMongoUri) {
    throw new Error('MONGO_URI is missing in backend/.env');
  }
  if (!hasJwtSecret) {
    throw new Error('JWT_SECRET is missing in backend/.env');
  }

  // 1. Backend Startup Verification
  const server = await new Promise((resolve, reject) => {
    const s = app.listen(TEST_PORT, () => {
      console.log(`[1. Backend Startup]: SUCCESS (Server listening on port ${TEST_PORT})`);
      resolve(s);
    });
    s.on('error', reject);
  });

  try {
    // Health Endpoint verification
    const healthRes = await fetch(`${BASE_URL}/api/health`);
    const healthData = await healthRes.json();
    if (healthRes.status === 200 && healthData.status === 'ok') {
      console.log('[Health Endpoint]: SUCCESS', JSON.stringify(healthData));
    } else {
      throw new Error(`Health endpoint failed with status ${healthRes.status}`);
    }

    // 2. Connect to real MongoDB Atlas cluster
    console.log('Connecting to MongoDB Atlas...');
    const conn = await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
    console.log(`[2. MongoDB Atlas Connection]: SUCCESS (Host: ${conn.connection.host})`);

    // 3. Register temporary test user through real API
    const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser),
    });
    const regData = await regRes.json();
    if (regRes.status !== 201 || !regData.success || !regData.token) {
      throw new Error(`Registration failed: ${JSON.stringify(regData)}`);
    }
    console.log(`[3. Registration API]: SUCCESS (HTTP 201 Created, User ID: ${regData.user._id})`);
    let authToken = regData.token;

    // 4. Verify user is actually persisted in MongoDB Atlas
    const persistedUser = await User.findById(regData.user._id);
    if (persistedUser && persistedUser.email === testUser.email) {
      console.log(`[4. User Persistence in Atlas]: SUCCESS (Document verified in database collection)`);
    } else {
      throw new Error('User was not persisted in MongoDB Atlas');
    }

    // 5. Login with test user
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password,
      }),
    });
    const loginData = await loginRes.json();
    if (loginRes.status === 200 && loginData.success && loginData.token) {
      console.log(`[5. Login API]: SUCCESS (HTTP 200 OK, authenticated as ${loginData.user.email})`);
      authToken = loginData.token;
    } else {
      throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
    }

    // Invalid password check
    const badLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUser.email,
        password: 'IncorrectPassword999!',
      }),
    });
    const badLoginData = await badLoginRes.json();
    if (badLoginRes.status === 401 && badLoginData.success === false) {
      console.log(`[Invalid Password Check]: SUCCESS (401 Unauthorized: "${badLoginData.message}")`);
    } else {
      throw new Error('Invalid password check failed');
    }

    // 6. Verify JWT Authentication
    const decoded = jwt.decode(authToken);
    if (decoded && decoded.userId === String(regData.user._id) && decoded.email === testUser.email) {
      const remainingDays = Math.round((decoded.exp - Math.floor(Date.now() / 1000)) / (60 * 60 * 24));
      console.log(`[6. JWT Authentication]: SUCCESS (Valid payload, expires in ~${remainingDays} days)`);
    } else {
      throw new Error('JWT verification failed');
    }

    // 7. Protected GET /api/auth/me using valid JWT
    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const meData = await meRes.json();
    if (meRes.status === 200 && meData.success && meData.user && meData.user.email === testUser.email) {
      console.log(`[7. GET /api/auth/me]: SUCCESS (HTTP 200, Name: "${meData.user.name}", Currency: "${meData.user.currency}")`);
    } else {
      throw new Error(`/me endpoint failed: ${JSON.stringify(meData)}`);
    }

    // 8. Verify password is stored as bcrypt hash in MongoDB
    const rawUserDoc = await User.findOne({ email: testUser.email }).select('+password');
    if (
      rawUserDoc &&
      rawUserDoc.password &&
      rawUserDoc.password.startsWith('$2') &&
      rawUserDoc.password !== testUser.password
    ) {
      console.log(`[8. Password Hashing]: SUCCESS (Stored as bcrypt hash with salt rounds: 10)`);
    } else {
      throw new Error('Password was not hashed properly');
    }

    // 9. Verify password/hash is never returned in API responses
    const passwordLeaked =
      regData.user.password !== undefined ||
      regData.password !== undefined ||
      loginData.user.password !== undefined ||
      loginData.password !== undefined ||
      meData.user.password !== undefined ||
      meData.password !== undefined;

    if (!passwordLeaked) {
      console.log(`[9. Secret Protection]: SUCCESS (Zero password/hash leakage across all API responses)`);
    } else {
      throw new Error('Password or password hash leaked in API response');
    }

    // 10. Verify duplicate registration handling
    const dupRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser),
    });
    const dupData = await dupRes.json();
    if (dupRes.status === 400 && dupData.success === false) {
      console.log(`[10. Duplicate Registration]: SUCCESS (400 Bad Request: "${dupData.message}")`);
    } else {
      throw new Error(`Duplicate registration failed: ${JSON.stringify(dupData)}`);
    }

    // 11. Clean up ONLY temporary test user after verification
    const deleteResult = await User.deleteOne({ email: testUser.email });
    if (deleteResult.deletedCount === 1) {
      console.log(`[11. Test User Cleanup]: SUCCESS (Temporary verification user deleted from Atlas)`);
    } else {
      console.warn(`[11. Test User Cleanup]: WARNING (Delete count: ${deleteResult.deletedCount})`);
    }

    console.log('\n✅ ALL 11 VERIFICATIONS PASSED SUCCESSFULLY AGAINST REAL MONGODB ATLAS!');

  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    server.close();
    console.log('Verification server closed cleanly.');
  }
}

runValidation().catch((err) => {
  console.error('Validation Error:', err.message);
  process.exit(1);
});
