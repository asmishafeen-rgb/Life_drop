const BloodRequest = require('../models/BloodRequest')
const { findPotentialDonors } = require('../utils/donorMatching')

async function getMatchingCandidates(req, res, next) {
  try {
    const request = await BloodRequest.findOne({
      _id: req.params.requestId,
      hospitalId: req.hospital._id,
    }).exec()

    if (!request) {
      const error = new Error('Blood request not found')
      error.statusCode = 404
      throw error
    }

    const radiusKm = req.query.radiusKm
      ? Number(req.query.radiusKm)
      : request.searchRadiusKm
    if (!Number.isInteger(radiusKm) || radiusKm < 1 || radiusKm > 100) {
      const error = new Error('Search radius must be between 1 and 100 km')
      error.statusCode = 400
      throw error
    }

    const potentialDonors = await findPotentialDonors(request, radiusKm)
    return res.json({
      success: true,
      requestId: request._id,
      radiusKm,
      locationMode: request.searchLocation?.coordinates ? 'radius' : 'locality',
      potentialDonors,
      notice:
        'These are potential matches only. Hospital personnel must confirm clinical eligibility before sending a request.',
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = { getMatchingCandidates }
