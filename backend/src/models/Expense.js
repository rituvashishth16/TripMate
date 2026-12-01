const mongoose = require('mongoose');

const ALLOWED_CATEGORIES = [
  'transport',
  'accommodation',
  'food',
  'activities',
  'shopping',
  'other',
];

const ALLOWED_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];

const expenseSchema = new mongoose.Schema(
  {
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: [true, 'Trip ID is required'],
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Expense category is required'],
      enum: {
        values: ALLOWED_CATEGORIES,
        message: '{VALUE} is not a valid category. Allowed: ' + ALLOWED_CATEGORIES.join(', '),
      },
      lowercase: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Expense amount is required'],
      min: [0.01, 'Expense amount must be greater than 0'],
      validate: {
        validator: (v) => typeof v === 'number' && !isNaN(v) && isFinite(v) && v > 0,
        message: 'Amount must be a finite positive number',
      },
    },
    currency: {
      type: String,
      enum: {
        values: ALLOWED_CURRENCIES,
        message: '{VALUE} is not a valid currency. Allowed: ' + ALLOWED_CURRENCIES.join(', '),
      },
      default: 'INR',
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Expense description is required'],
      trim: true,
      maxlength: [250, 'Description cannot exceed 250 characters'],
    },
    expenseDate: {
      type: Date,
      required: [true, 'Expense date is required'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound index for efficient user-isolated trip expense queries
expenseSchema.index({ tripId: 1, userId: 1, expenseDate: -1 });

// Clean JSON serialization
expenseSchema.methods.toJSON = function () {
  const expenseObj = this.toObject();
  delete expenseObj.__v;
  return expenseObj;
};

const Expense = mongoose.model('Expense', expenseSchema);

module.exports = Expense;
module.exports.ALLOWED_CATEGORIES = ALLOWED_CATEGORIES;
module.exports.ALLOWED_CURRENCIES = ALLOWED_CURRENCIES;
