const crypto = require('node:crypto')
const mongoose = require('mongoose')

const donorSchema = new mongoose.Schema(
  {
    donorCode: {
      type: String,
      unique: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      select: false,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      select: false,
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      required: true,
      index: true,
    },
    ageRange: {
      type: String,
      enum: ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'],
      default: null,
    },
    city: { type: String, required: true, trim: true, index: true },
    locality: { type: String, required: true, trim: true },
    lastDonationDate: {
      type: Date,
      default: null,
      validate: {
        validator(value) {
          return !value || value <= new Date()
        },
        message: 'Last donation date cannot be in the future',
      },
    },
    completedDonations: {
      type: Number,
      min: 0,
      default: null,
      validate: {
        validator(value) {
          return value == null || Number.isInteger(value)
        },
        message: 'Completed donations must be a whole number',
      },
    },
    postalCode: { type: String, default: '' },
    location: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
        select: false,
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
    availability: {
      type: String,
      enum: ['available', 'unavailable'],
      default: 'unavailable',
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
      index: true,
    },
    matchingConsent: {
      type: Boolean,
      default: false,
    },
    medicalReportPath: {
      type: String,
      select: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
)

donorSchema.index({ location: '2dsphere' })

donorSchema.pre('validate', function createDonorCode() {
  if (!this.donorCode) {
    this.donorCode = `LD-${crypto.randomBytes(5).toString('hex').toUpperCase()}`
  }
})

module.exports = mongoose.model('Donor', donorSchema)
