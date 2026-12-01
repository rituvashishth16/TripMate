const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    travelers: {
      type: Number,
      required: [true, 'Number of travelers is required'],
      min: [1, 'Travelers must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'Travelers must be a whole integer',
      },
    },
    currency: {
      type: String,
      enum: {
        values: ['INR', 'USD', 'EUR', 'GBP'],
        message: '{VALUE} is not a valid currency. Allowed: INR, USD, EUR, GBP',
      },
      default: 'INR',
    },
    budget: {
      type: Number,
      min: [0, 'Budget cannot be negative'],
      default: 0,
    },
    status: {
      type: String,
      enum: {
        values: ['planned', 'ongoing', 'completed'],
        message: '{VALUE} is not a valid status. Allowed: planned, ongoing, completed',
      },
      default: 'planned',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/**
 * Server-side inclusive duration calculation in days.
 * e.g., 2026-10-01 to 2026-10-04 = 4 days
 */
tripSchema.virtual('duration').get(function () {
  if (!this.startDate || !this.endDate) return 0;
  const start = new Date(this.startDate);
  const end = new Date(this.endDate);
  const diffTime = end.getTime() - start.getTime();
  if (diffTime < 0) return 0;
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays;
});

// Clean JSON serialization
tripSchema.methods.toJSON = function () {
  const tripObj = this.toObject();
  delete tripObj.__v;
  return tripObj;
};

const Trip = mongoose.model('Trip', tripSchema);

module.exports = Trip;
