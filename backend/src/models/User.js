const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false,
    },
    currency: {
      type: String,
      enum: {
        values: ['INR', 'USD', 'EUR', 'GBP'],
        message: '{VALUE} is not a valid currency. Allowed currencies: INR, USD, EUR, GBP',
      },
      default: 'INR',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [25, 'Phone number cannot exceed 25 characters'],
      default: '',
      validate: {
        validator: function (v) {
          if (!v || v.trim() === '') return true;
          return /^(\+?[0-9\s\-()]{7,25})$/.test(v.trim());
        },
        message: 'Please provide a valid phone number',
      },
    },
    profilePhoto: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [250, 'Bio cannot exceed 250 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema.virtual('preferredCurrency')
  .get(function () {
    return this.currency;
  })
  .set(function (val) {
    this.currency = val;
  });

// Hash password with 10 salt rounds before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Instance method to compare candidate password with stored hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Safe JSON serialization: strip password and internal version key
userSchema.methods.toJSON = function () {
  const userObj = this.toObject();
  delete userObj.password;
  delete userObj.__v;
  userObj.preferredCurrency = userObj.currency;
  return userObj;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
