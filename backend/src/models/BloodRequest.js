const mongoose = require('mongoose')

const donorRequestSchema = new mongoose.Schema(
  {
    donorCode: { type: String, required: true },
    status: {
      type: String,
      enum: ['recorded', 'sent', 'accepted', 'rejected', 'cancelled'],
      default: 'recorded',
    },
    medicalEligibilityConfirmedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true,
    },
    medicalEligibilityConfirmedAt: { type: Date, required: true },
    recordedAt: { type: Date, default: Date.now },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

const bloodRequestSchema = new mongoose.Schema(
  {
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true,
      index: true,
    },
    hospitalSnapshot: {
      hospitalName: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, default: '' },
      locality: { type: String, required: true },
      postalCode: { type: String, default: '' },
      contactPhone: { type: String, required: true },
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      required: true,
    },
    component: {
      type: String,
      enum: ['whole_blood', 'red_cells', 'plasma', 'platelets'],
      required: true,
    },
    unitsRequired: { type: Number, min: 1, max: 100, required: true },
    urgency: {
      type: String,
      enum: ['routine', 'urgent', 'emergency'],
      required: true,
      index: true,
    },
    requiredAt: { type: Date, required: true, index: true },
    patientName: { type: String, required: true, select: false },
    patientNameNormalized: { type: String, required: true, select: false },
    requiredDateKey: { type: String, required: true, select: false },
    patientAge: { type: Number, min: 0, max: 120, required: true },
    medicalCondition: { type: String, default: '', maxlength: 500, select: false },
    additionalInstructions: { type: String, default: '', maxlength: 1000 },
    searchCity: { type: String, required: true },
    searchLocality: { type: String, required: true },
    searchPostalCode: { type: String, default: '' },
    searchLocation: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
        validate: {
          validator(value) {
            return (
              !value ||
              value.length === 0 ||
              value.length === 2 &&
                value[0] >= -180 &&
                value[0] <= 180 &&
                value[1] >= -90 &&
                value[1] <= 90
            )
          },
          message: 'Coordinates must be [longitude, latitude]',
        },
      },
    },
    locationConsent: { type: Boolean, default: false },
    searchRadiusKm: { type: Number, min: 1, max: 100, default: 25 },
    status: {
      type: String,
      enum: ['open', 'partially_fulfilled', 'fulfilled', 'cancelled'],
      default: 'open',
      index: true,
    },
    donorRequests: { type: [donorRequestSchema], default: [] },
  },
  { timestamps: true },
)

bloodRequestSchema.index({ hospitalId: 1, status: 1, createdAt: -1 })
bloodRequestSchema.index(
  {
    hospitalId: 1,
    patientNameNormalized: 1,
    bloodGroup: 1,
    component: 1,
    requiredDateKey: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['open', 'partially_fulfilled'] },
    },
  },
)

module.exports = mongoose.model('BloodRequest', bloodRequestSchema)
