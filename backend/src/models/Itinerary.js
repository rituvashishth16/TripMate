const mongoose = require('mongoose');

const itineraryItemSchema = new mongoose.Schema(
  {
    placeId: {
      type: String,
      default: null,
    },
    osmId: {
      type: Number,
      default: null,
    },
    placeName: {
      type: String,
      required: [true, 'Place name is required'],
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'place',
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: -180,
      max: 180,
    },
    suggestedStartTime: {
      type: String,
      required: [true, 'Suggested start time is required'],
    },
    suggestedEndTime: {
      type: String,
      required: [true, 'Suggested end time is required'],
    },
    weatherContext: {
      type: String,
      default: null,
    },
    source: {
      type: String,
      default: 'OpenStreetMap Overpass',
    },
  },
  { _id: false }
);

const weatherContextSchema = new mongoose.Schema(
  {
    date: { type: String, default: null },
    weatherCode: { type: Number, default: null },
    description: { type: String, default: null },
    temperatureMax: { type: Number, default: null },
    temperatureMin: { type: Number, default: null },
    precipitationSum: { type: Number, default: null },
    precipitationProbabilityMax: { type: Number, default: null },
    windSpeedMax: { type: Number, default: null },
  },
  { _id: false }
);

const itineraryDaySchema = new mongoose.Schema(
  {
    dayNumber: {
      type: Number,
      required: [true, 'Day number is required'],
      min: 1,
    },
    date: {
      type: String,
      required: [true, 'Date string is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD'],
    },
    weatherContext: {
      type: weatherContextSchema,
      default: null,
    },
    items: {
      type: [itineraryItemSchema],
      default: [],
    },
  },
  { _id: false }
);

const itinerarySchema = new mongoose.Schema(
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
    days: {
      type: [itineraryDaySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound index to guarantee fast user-isolated trip lookup
itinerarySchema.index({ tripId: 1, userId: 1 }, { unique: true });

// Clean JSON serialization
itinerarySchema.methods.toJSON = function () {
  const itineraryObj = this.toObject();
  delete itineraryObj.__v;
  return itineraryObj;
};

const Itinerary = mongoose.model('Itinerary', itinerarySchema);

module.exports = Itinerary;
