const jwt = require('jsonwebtoken');

/**
 * Sign a JWT token for an authenticated user.
 * Payload: { userId, email }
 * Expiry: 7 days
 */
const generateToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim() === '') {
    throw new Error('JWT_SECRET environment variable is missing.');
  }

  return jwt.sign(
    {
      userId: user._id,
      email: user.email,
    },
    secret,
    {
      expiresIn: '7d',
    }
  );
};

/**
 * Verify a JWT token using JWT_SECRET from environment.
 */
const verifyToken = (token) => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim() === '') {
    throw new Error('JWT_SECRET environment variable is missing.');
  }

  return jwt.verify(token, secret);
};

module.exports = {
  generateToken,
  verifyToken,
};
