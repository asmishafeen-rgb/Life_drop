const express = require('express')
const { body, param, validationResult } = require('express-validator')
const requireAuth = require('../middleware/requireAuth')
const requireRole = require('../middleware/roleMiddleware')
const requireVerifiedHospital = require('../middleware/requireVerifiedHospital')
const {
  createBloodRequest,
  listBloodRequests,
  getBloodRequest,
  cancelBloodRequest,
  sendDonorRequest,
} = require('../controllers/bloodRequestController')
const { getMatchingCandidates } = require('../controllers/matchingController')

const router = express.Router()

function validateRequestId(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Invalid blood request identifier',
      errors: errors.array(),
    })
  }
  return next()
}

router.use(requireAuth, requireRole('hospital'), requireVerifiedHospital)

router.post(
  '/',
  [
    body('bloodGroup').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
    body('component').isIn(['whole_blood', 'red_cells', 'plasma', 'platelets']),
    body('unitsRequired').isInt({ min: 1, max: 100 }).toInt(),
    body('urgency').isIn(['routine', 'urgent', 'emergency']),
    body('requiredAt').isISO8601().toDate(),
    body('patientName').isString().trim().isLength({ min: 2, max: 100 }),
    body('patientAge').isInt({ min: 0, max: 120 }).toInt(),
    body('medicalCondition').optional().isString().trim().isLength({ max: 500 }),
    body('additionalInstructions')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 1000 }),
    body('searchCity').optional().isString().trim().isLength({ max: 100 }),
    body('searchLocality').optional().isString().trim().isLength({ max: 100 }),
    body('searchPostalCode').optional().isString().trim().isLength({ max: 12 }),
    body('searchRadiusKm').optional().isInt({ min: 1, max: 100 }).toInt(),
    body('locationConsent').optional().isBoolean().toBoolean(),
    body('searchLocation')
      .optional({ nullable: true })
      .custom((location) => {
        if (
          location?.type !== 'Point' ||
          !Array.isArray(location.coordinates) ||
          location.coordinates.length !== 2
        ) {
          return false
        }
        const [longitude, latitude] = location.coordinates
        return (
          Number.isFinite(longitude) &&
          longitude >= -180 &&
          longitude <= 180 &&
          Number.isFinite(latitude) &&
          latitude >= -90 &&
          latitude <= 90
        )
      })
      .withMessage('Location must be a GeoJSON point with valid coordinates'),
  ],
  createBloodRequest,
)

router.get('/', listBloodRequests)
router.get(
  '/:requestId/matches',
  [param('requestId').isMongoId()],
  validateRequestId,
  getMatchingCandidates,
)
router.post(
  '/:requestId/donor-requests',
  [
    param('requestId').isMongoId(),
    body('donorId').isString().matches(/^LD-[\da-fA-F]{10}$/),
    body('medicalEligibilityConfirmed')
      .custom((value) => value === true)
      .withMessage('Hospital personnel must confirm clinical eligibility first'),
  ],
  validateRequestId,
  sendDonorRequest,
)
router.patch(
  '/:requestId/cancel',
  [param('requestId').isMongoId()],
  validateRequestId,
  cancelBloodRequest,
)
router.get(
  '/:requestId',
  [param('requestId').isMongoId()],
  validateRequestId,
  getBloodRequest,
)

module.exports = router
