const path = require('node:path')
const fs = require('node:fs/promises')
const { validationResult } = require('express-validator')
const Admin = require('../models/Admin')
const Hospital = require('../models/Hospital')
const { createWorkspaceActivity } = require('../utils/workspaceService')

const hospitalDocumentDirectory = path.resolve(
  __dirname,
  '..',
  '..',
  'private-storage',
  'hospital-documents',
)

async function listHospitals(req, res, next) {
  try {
    const status = req.query.verificationStatus || 'pending'
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid hospital verification status',
      })
    }

    const hospitals = await Hospital.find({ verificationStatus: status })
      .select(
        'hospitalName contactName email phone locality address licenseNumber verificationStatus verificationNote createdAt',
      )
      .sort({ createdAt: 1 })
      .lean()

    return res.json({ success: true, hospitals })
  } catch (error) {
    return next(error)
  }
}

async function reviewHospital(req, res, next) {
  const validationErrors = validationResult(req)
  if (!validationErrors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Invalid verification decision',
      errors: validationErrors.array(),
    })
  }

  try {
    const hospital = await Hospital.findById(req.params.hospitalId)
      .select('+verificationDocumentKey')
      .exec()

    if (!hospital) {
      const error = new Error('Hospital application not found')
      error.statusCode = 404
      throw error
    }
    if (hospital.verificationStatus !== 'pending') {
      const error = new Error('This hospital application has already been reviewed')
      error.statusCode = 409
      throw error
    }
    if (!hospital.verificationDocumentKey) {
      const error = new Error('Hospital verification document is unavailable')
      error.statusCode = 409
      throw error
    }
    try {
      await fs.access(path.join(hospitalDocumentDirectory, hospital.verificationDocumentKey))
    } catch {
      const error = new Error('Hospital verification document is unavailable')
      error.statusCode = 409
      throw error
    }

    hospital.verificationStatus = req.body.verificationStatus
    hospital.verificationNote = req.body.verificationNote?.trim() || ''
    hospital.reviewedBy = req.user.id
    hospital.reviewedAt = new Date()
    await hospital.save()

    const admin = await Admin.findById(req.user.id).select('name').lean()
    const decision = hospital.verificationStatus
    await createWorkspaceActivity({
      actorId: req.user.id,
      actorName: admin?.name || 'Administrator',
      action: `hospital.${decision}`,
      description: `${hospital.hospitalName} application ${decision}`,
      metadata: {
        hospitalId: String(hospital._id),
        verificationStatus: decision,
      },
    })

    return res.json({
      success: true,
      hospital: {
        id: hospital._id,
        hospitalName: hospital.hospitalName,
        verificationStatus: hospital.verificationStatus,
        verificationNote: hospital.verificationNote,
        reviewedAt: hospital.reviewedAt,
      },
    })
  } catch (error) {
    return next(error)
  }
}

async function downloadHospitalDocument(req, res, next) {
  const validationErrors = validationResult(req)
  if (!validationErrors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Invalid hospital identifier',
      errors: validationErrors.array(),
    })
  }

  try {
    const hospital = await Hospital.findById(req.params.hospitalId)
      .select('+verificationDocumentKey')
      .exec()

    if (!hospital) {
      const error = new Error('Hospital application not found')
      error.statusCode = 404
      throw error
    }

    const key = hospital.verificationDocumentKey
    if (!/^[\da-f-]{36}\.(pdf|jpg|png)$/.test(key || '')) {
      const error = new Error('Hospital verification document is unavailable')
      error.statusCode = 404
      throw error
    }

    const documentPath = path.resolve(hospitalDocumentDirectory, key)
    if (path.dirname(documentPath) !== hospitalDocumentDirectory) {
      const error = new Error('Hospital verification document is unavailable')
      error.statusCode = 404
      throw error
    }

    return res.download(documentPath, `hospital-verification${path.extname(key)}`, (error) => {
      if (error && !res.headersSent) next(error)
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  listHospitals,
  reviewHospital,
  downloadHospitalDocument,
}
