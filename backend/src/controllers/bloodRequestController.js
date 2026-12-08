const { validationResult } = require('express-validator')
const BloodRequest = require('../models/BloodRequest')
const { findPotentialDonors } = require('../utils/donorMatching')

const activeStatuses = ['open', 'partially_fulfilled']

function sendValidationErrors(req, res) {
  const errors = validationResult(req)
  if (errors.isEmpty()) return false

  res.status(400).json({
    success: false,
    message: 'Please correct the blood request information',
    errors: errors.array(),
  })
  return true
}

function serializeRequest(request) {
  return {
    id: request._id,
    hospital: request.hospitalSnapshot,
    bloodGroup: request.bloodGroup,
    component: request.component,
    unitsRequired: request.unitsRequired,
    urgency: request.urgency,
    requiredAt: request.requiredAt,
    patientName: request.patientName,
    patientAge: request.patientAge,
    medicalCondition: request.medicalCondition,
    additionalInstructions: request.additionalInstructions,
    searchCity: request.searchCity,
    searchLocality: request.searchLocality,
    searchPostalCode: request.searchPostalCode,
    searchRadiusKm: request.searchRadiusKm,
    status: request.status,
    donorRequests: request.donorRequests.map((donorRequest) => ({
      donorId: donorRequest.donorCode,
      status: donorRequest.status,
      recordedAt: donorRequest.recordedAt,
    })),
    createdAt: request.createdAt,
  }
}

async function createBloodRequest(req, res, next) {
  if (sendValidationErrors(req, res)) return

  try {
    const requiredAt = new Date(req.body.requiredAt)
    if (!Number.isFinite(requiredAt.getTime()) || requiredAt.getTime() < Date.now() - 60_000) {
      return res.status(400).json({
        success: false,
        message: 'Required date and time cannot be in the past',
      })
    }

    const location = req.body.searchLocation
    const hasCoordinates =
      location?.type === 'Point' &&
      Array.isArray(location.coordinates) &&
      location.coordinates.length === 2
    if (hasCoordinates && req.body.locationConsent !== true) {
      return res.status(400).json({
        success: false,
        message: 'Confirm permission before using the hospital location for this search',
      })
    }

    const patientName = req.body.patientName.trim()
    const patientNameNormalized = patientName.toLocaleLowerCase('en')
    const dayStart = new Date(requiredAt)
    dayStart.setUTCHours(0, 0, 0, 0)
    const nextDay = new Date(dayStart)
    nextDay.setUTCDate(nextDay.getUTCDate() + 1)

    const existingRequest = await BloodRequest.findOne({
      hospitalId: req.hospital._id,
      patientNameNormalized,
      bloodGroup: req.body.bloodGroup,
      component: req.body.component,
      status: { $in: activeStatuses },
      requiredAt: { $gte: dayStart, $lt: nextDay },
    }).select('_id').exec()

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message: 'An active request for this patient, blood group, and date already exists',
        requestId: existingRequest._id,
      })
    }

    const searchCity = req.body.searchCity?.trim() || req.hospital.city || ''
    const searchLocality =
      req.body.searchLocality?.trim() || req.hospital.locality
    if (!searchCity && !searchLocality) {
      return res.status(400).json({
        success: false,
        message: 'Enter a city or locality to search for donors',
      })
    }

    const request = new BloodRequest({
      hospitalId: req.hospital._id,
      hospitalSnapshot: {
        hospitalName: req.hospital.hospitalName,
        address: req.hospital.address,
        city: req.hospital.city || '',
        locality: req.hospital.locality,
        postalCode: req.hospital.postalCode || '',
        contactPhone: req.hospital.phone,
      },
      bloodGroup: req.body.bloodGroup,
      component: req.body.component,
      unitsRequired: req.body.unitsRequired,
      urgency: req.body.urgency,
      requiredAt,
      patientName,
      patientNameNormalized,
      requiredDateKey: dayStart.toISOString().slice(0, 10),
      patientAge: req.body.patientAge,
      medicalCondition: req.body.medicalCondition?.trim() || '',
      additionalInstructions: req.body.additionalInstructions?.trim() || '',
      searchCity,
      searchLocality,
      searchPostalCode:
        req.body.searchPostalCode?.trim() || req.hospital.postalCode || '',
      searchLocation: hasCoordinates ? location : undefined,
      locationConsent: hasCoordinates && req.body.locationConsent === true,
      searchRadiusKm: req.body.searchRadiusKm || 25,
    })

    await request.save()
    return res.status(201).json({
      success: true,
      request: serializeRequest(request),
    })
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.requiredDateKey) {
      return res.status(409).json({
        success: false,
        message: 'An active request for this patient, blood group, and date already exists',
      })
    }
    return next(error)
  }
}

async function listBloodRequests(req, res, next) {
  try {
    const requests = await BloodRequest.find({ hospitalId: req.hospital._id })
      .select('+patientName +medicalCondition')
      .sort({ createdAt: -1 })
      .limit(100)
      .exec()

    return res.json({
      success: true,
      requests: requests.map(serializeRequest),
    })
  } catch (error) {
    return next(error)
  }
}

async function getBloodRequest(req, res, next) {
  try {
    const request = await BloodRequest.findOne({
      _id: req.params.requestId,
      hospitalId: req.hospital._id,
    })
      .select('+patientName +medicalCondition')
      .exec()

    if (!request) {
      const error = new Error('Blood request not found')
      error.statusCode = 404
      throw error
    }

    return res.json({ success: true, request: serializeRequest(request) })
  } catch (error) {
    return next(error)
  }
}

async function cancelBloodRequest(req, res, next) {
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
    if (!activeStatuses.includes(request.status)) {
      const error = new Error('Only active requests can be cancelled')
      error.statusCode = 409
      throw error
    }

    request.status = 'cancelled'
    request.donorRequests.forEach((donorRequest) => {
      if (['recorded', 'sent'].includes(donorRequest.status)) {
        donorRequest.status = 'cancelled'
      }
    })
    await request.save()

    return res.json({ success: true, request: serializeRequest(request) })
  } catch (error) {
    return next(error)
  }
}

async function sendDonorRequest(req, res, next) {
  if (sendValidationErrors(req, res)) return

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
    if (!activeStatuses.includes(request.status)) {
      const error = new Error('This blood request is no longer active')
      error.statusCode = 409
      throw error
    }

    const potentialDonors = await findPotentialDonors(
      request,
      request.searchRadiusKm,
    )
    const candidate = potentialDonors.find(
      (donor) => donor.donorId === req.body.donorId,
    )
    if (!candidate || candidate.availability !== 'available') {
      const error = new Error('Donor is no longer an available matching candidate')
      error.statusCode = 409
      throw error
    }

    const updatedRequest = await BloodRequest.findOneAndUpdate(
      {
        _id: request._id,
        hospitalId: req.hospital._id,
        status: { $in: activeStatuses },
        donorRequests: {
          $not: {
            $elemMatch: {
              donorCode: req.body.donorId,
              status: { $in: ['recorded', 'sent', 'accepted'] },
            },
          },
        },
      },
      {
        $push: {
          donorRequests: {
            donorCode: req.body.donorId,
            status: 'recorded',
            medicalEligibilityConfirmedBy: req.hospital._id,
            medicalEligibilityConfirmedAt: new Date(),
          },
        },
      },
      { new: true, runValidators: true },
    ).exec()

    if (!updatedRequest) {
      const error = new Error('A request has already been sent to this donor')
      error.statusCode = 409
      throw error
    }

    return res.status(201).json({
      success: true,
      donorRequest: {
        donorId: req.body.donorId,
        status: 'recorded',
      },
      message: 'Invitation recorded. Donor notification delivery is not configured.',
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  createBloodRequest,
  listBloodRequests,
  getBloodRequest,
  cancelBloodRequest,
  sendDonorRequest,
}
