const express = require('express');
const {
  register,
  login,
  getMe,
  updateProfile,
  uploadPhoto,
} = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const { uploadProfilePhoto } = require('../middleware/upload');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);
router.post('/profile/photo', authenticate, uploadProfilePhoto, uploadPhoto);

module.exports = router;
