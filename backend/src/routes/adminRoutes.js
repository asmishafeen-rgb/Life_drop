const express = require('express')
const { body, param } = require('express-validator')
const requireAuth = require('../middleware/requireAuth')
const requireRole = require('../middleware/roleMiddleware')
const {
  listHospitals,
  reviewHospital,
  downloadHospitalDocument,
} = require('../controllers/adminController')

const router = express.Router()

router.use(requireAuth, requireRole('admin'))
router.get('/hospitals', listHospitals)
router.get(
  '/hospitals/:hospitalId/document',
  [param('hospitalId').isMongoId()],
  downloadHospitalDocument,
)
router.patch(
  '/hospitals/:hospitalId/verification',
  [
    param('hospitalId').isMongoId(),
    body('verificationStatus').isIn(['approved', 'rejected']),
    body('verificationNote')
      .if(body('verificationStatus').equals('rejected'))
      .isString()
      .trim()
      .isLength({ min: 5, max: 500 }),
    body('verificationNote').optional().isString().trim().isLength({ max: 500 }),
  ],
  reviewHospital,
)

module.exports = router
