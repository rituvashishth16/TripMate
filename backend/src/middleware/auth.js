const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');

/**
 * Authentication middleware to verify JWT in Authorization header.
 * Form expected: Authorization: Bearer <token>
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No authorization header provided.',
      });
    }

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Malformed authorization header. Format must be Bearer <token>.',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token || token.trim() === '') {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Authentication token is missing.',
      });
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Access denied. Authentication token has expired.',
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid authentication token.',
      });
    }

    // Retrieve user from DB to ensure account is active and exists
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. The user for this token no longer exists.',
      });
    }

    // Attach user to request (user data isolation for trips/expenses)
    req.user = user;
    req.user.userId = user._id;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authenticate;
