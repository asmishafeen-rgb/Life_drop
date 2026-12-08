const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const memberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
    },
    memberType: {
      type: String,
      enum: ['donor', 'recipient', 'both'],
      default: 'donor',
    },
    bloodGroup: {
      type: String,
      enum: ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      default: '',
    },
    city: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    locality: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['member'],
      default: 'member',
      immutable: true,
    },
    refreshTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
)

memberSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash)
}

memberSchema.methods.setPassword = async function setPassword(password) {
  this.passwordHash = await bcrypt.hash(password, 12)
}

module.exports = mongoose.model('Member', memberSchema)
