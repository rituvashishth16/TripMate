const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const isServerlessDeployment = () => Boolean(process.env.VERCEL);

// Dedicated local directory for profile uploads
const UPLOAD_DIR = path.join(__dirname, '../../uploads/profiles');

const ensureUploadDir = () => {
  if (isServerlessDeployment()) {
    return false;
  }
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
  return true;
};

// Ensure upload directory exists only in non-serverless environments
ensureUploadDir();

// Allowed MIME types and mapping to safe extension
const ALLOWED_MIME_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

// Storage configuration with secure random filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES[file.mimetype] || path.extname(file.originalname).toLowerCase();
    const randomHex = crypto.randomBytes(8).toString('hex');
    const safeName = `profile-${Date.now()}-${randomHex}${ext}`;
    cb(null, safeName);
  },
});

// File filter: validate image MIME type strictly
const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    const error = new Error('Invalid file type. Only JPEG, PNG, WEBP, and GIF images are permitted.');
    error.statusCode = 400;
    cb(error, false);
  }
};

// Limit max file size to 5MB
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter,
});

const uploadFields = upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'profilePhoto', maxCount: 1 },
]);

const uploadProfilePhoto = (req, res, next) => {
  if (isServerlessDeployment()) {
    return res.status(501).json({
      success: false,
      code: 'PHOTO_UPLOAD_UNSUPPORTED',
      message: 'Profile photo upload is disabled in serverless production because local disk storage is not persistent without external object storage.',
    });
  }

  ensureUploadDir();
  uploadFields(req, res, (err) => {
    if (err) {
      return next(err);
    }
    if (req.files) {
      if (req.files.photo && req.files.photo[0]) {
        req.file = req.files.photo[0];
      } else if (req.files.profilePhoto && req.files.profilePhoto[0]) {
        req.file = req.files.profilePhoto[0];
      }
    }
    next();
  });
};

module.exports = {
  uploadProfilePhoto,
  UPLOAD_DIR,
  isServerlessDeployment,
};
