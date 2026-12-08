const Hospital = require('../models/Hospital')

async function requireVerifiedHospital(req, res, next) {
  try {
    const hospital = await Hospital.findById(req.user.id).exec()

    if (!hospital || !hospital.isActive) {
      const error = new Error('Hospital account is unavailable')
      error.statusCode = 403
      throw error
    }
    if (hospital.verificationStatus !== 'approved') {
      const error = new Error('Admin verification is required before requesting blood')
      error.statusCode = 403
      throw error
    }

    req.hospital = hospital
    return next()
  } catch (error) {
    return next(error)
  }
}

module.exports = requireVerifiedHospital
