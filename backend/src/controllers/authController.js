const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');

/**
 * Register a new user.
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, currency, bio } = req.body;

    // Explicit field validation
    if (!name || typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Name is required and must be between 2 and 50 characters long.',
      });
    }

    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'A valid email address is required.',
      });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password is required and must be at least 6 characters long.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check for existing user with this email
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Build user payload
    const userPayload = {
      name: name.trim(),
      email: normalizedEmail,
      password,
    };

    if (currency) {
      userPayload.currency = currency;
    }
    if (bio !== undefined) {
      userPayload.bio = bio;
    }

    // Create user in MongoDB
    const user = await User.create(userPayload);

    // Generate JWT
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Log in an existing user.
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are both required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // Query user and explicitly select password hash
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Compare candidate password
    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Generate JWT
    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current authenticated user profile.
 * GET /api/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    // req.user was populated by authenticate middleware
    return res.status(200).json({
      success: true,
      user: req.user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update authenticated user's profile.
 * PUT /api/auth/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.userId;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    const { name, email, phone, preferredCurrency, currency, bio, profilePhoto } = req.body;

    // Validate Name
    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 50) {
        return res.status(400).json({
          success: false,
          message: 'Name is required and must be between 2 and 50 characters long.',
        });
      }
      user.name = name.trim();
    }

    // Validate Email & Enforce Uniqueness
    if (email !== undefined) {
      if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({
          success: false,
          message: 'A valid email address is required.',
        });
      }
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const existingEmailUser = await User.findOne({
          email: normalizedEmail,
          _id: { $ne: user._id },
        });
        if (existingEmailUser) {
          return res.status(400).json({
            success: false,
            message: 'An account with this email address already exists.',
          });
        }
        user.email = normalizedEmail;
      }
    }

    // Validate Phone
    if (phone !== undefined) {
      if (typeof phone !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Phone number must be a string.',
        });
      }
      const trimmedPhone = phone.trim();
      if (trimmedPhone !== '' && !/^(\+?[0-9\s\-()]{7,25})$/.test(trimmedPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid phone number (7-25 digits/symbols).',
        });
      }
      user.phone = trimmedPhone;
    }

    // Validate Preferred Currency
    const newCurrency = preferredCurrency !== undefined ? preferredCurrency : currency;
    if (newCurrency !== undefined) {
      const allowedCurrencies = ['INR', 'USD', 'EUR', 'GBP'];
      if (!allowedCurrencies.includes(String(newCurrency).toUpperCase().trim())) {
        return res.status(400).json({
          success: false,
          message: `Currency must be one of: ${allowedCurrencies.join(', ')}.`,
        });
      }
      user.currency = String(newCurrency).toUpperCase().trim();
    }

    // Validate Bio
    if (bio !== undefined) {
      if (typeof bio !== 'string' || bio.trim().length > 250) {
        return res.status(400).json({
          success: false,
          message: 'Bio cannot exceed 250 characters.',
        });
      }
      user.bio = bio.trim();
    }

    // Update profilePhoto if passed as a string or null (e.g. remove photo)
    if (profilePhoto !== undefined) {
      if (profilePhoto === null || profilePhoto === '') {
        if (user.profilePhoto && user.profilePhoto.startsWith('/uploads/profiles/')) {
          const oldFilePath = path.join(__dirname, '../../uploads/profiles', path.basename(user.profilePhoto));
          if (fs.existsSync(oldFilePath)) {
            try {
              fs.unlinkSync(oldFilePath);
            } catch (e) {
              // Ignore unlink errors
            }
          }
        }
        user.profilePhoto = null;
      } else if (typeof profilePhoto === 'string') {
        user.profilePhoto = profilePhoto.trim();
      }
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Upload profile photo for authenticated user.
 * POST /api/auth/profile/photo
 */
const uploadPhoto = async (req, res, next) => {
  try {
    if (process.env.VERCEL) {
      return res.status(501).json({
        success: false,
        code: 'PHOTO_UPLOAD_UNSUPPORTED',
        message: 'Profile photo upload is disabled in serverless production because local disk storage is not persistent without external object storage.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file uploaded. Please select an image (JPEG, PNG, WEBP, or GIF).',
      });
    }

    const userId = req.user._id || req.user.userId;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    // Safely remove old profile photo file if present
    if (user.profilePhoto && user.profilePhoto.startsWith('/uploads/profiles/')) {
      const oldFilePath = path.join(__dirname, '../../uploads/profiles', path.basename(user.profilePhoto));
      if (fs.existsSync(oldFilePath)) {
        try {
          fs.unlinkSync(oldFilePath);
        } catch (e) {
          // Ignore unlink errors
        }
      }
    }

    const photoUrl = `/uploads/profiles/${req.file.filename}`;
    user.profilePhoto = photoUrl;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile photo uploaded successfully.',
      profilePhoto: photoUrl,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  uploadPhoto,
};
