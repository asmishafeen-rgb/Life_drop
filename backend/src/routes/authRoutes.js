const express = require('express')
const rateLimit = require('express-rate-limit')
const { body } = require('express-validator')
const requireAuth = require('../middleware/requireAuth')
const requireRole = require('../middleware/roleMiddleware')
const {
  adminLogin,
  hospitalLogin,
  hospitalRegister,
  memberLogin,
  memberRegister,
  refreshAdminSession,
  refreshHospitalSession,
  refreshMemberSession,
  refreshAnySession,
  logout,
  getProfile,
  updateMemberProfile,
} = require('../controllers/authController')
const { uploadHospitalDocument } = require('../middleware/uploadMiddleware')

const router = express.Router()
const authAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Try again in 15 minutes.',
  },
})

router.post(
  '/admin/login',
  authAttemptLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 12 }),
  ],
  adminLogin,
)

router.post('/admin/refresh', refreshAdminSession)
router.post('/hospital/refresh', refreshHospitalSession)
router.post('/member/refresh', refreshMemberSession)
router.post('/session/refresh', refreshAnySession)
router.post(
  '/hospital/register',
  authAttemptLimiter,
  uploadHospitalDocument,
  [
    body('hospitalName').isString().trim().isLength({ min: 2, max: 150 }),
    body('contactName').isString().trim().isLength({ min: 2, max: 100 }),
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 12, max: 128 }),
    body('phone').isString().trim().isLength({ min: 7, max: 20 }),
    body('locality').isString().trim().isLength({ min: 2, max: 100 }),
    body('city').optional().isString().trim().isLength({ max: 100 }),
    body('postalCode').optional().isString().trim().isLength({ max: 12 }),
    body('address').isString().trim().isLength({ min: 5, max: 250 }),
    body('licenseNumber').isString().trim().isLength({ min: 3, max: 100 }),
  ],
  hospitalRegister,
)
router.post(
  '/hospital/login',
  authAttemptLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 12, max: 128 }),
  ],
  hospitalLogin,
)
router.post(
  '/member/register',
  authAttemptLimiter,
  [
    body('name').isString().trim().isLength({ min: 2, max: 100 }),
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 12, max: 128 }),
    body('phone').optional({ checkFalsy: true }).isString().trim().isLength({ min: 7, max: 20 }),
    body('memberType').optional().isIn(['donor', 'recipient', 'both']),
    body('bloodGroup').optional({ checkFalsy: true }).isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
    body('city').optional({ checkFalsy: true }).isString().trim().isLength({ max: 100 }),
    body('locality').optional({ checkFalsy: true }).isString().trim().isLength({ max: 100 }),
  ],
  memberRegister,
)
router.post(
  '/member/login',
  authAttemptLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 12, max: 128 }),
  ],
  memberLogin,
)
router.post(
  '/logout',
  requireAuth,
  requireRole('admin', 'member'),
  logout,
)
router.post(
  '/admin/logout',
  requireAuth,
  requireRole('admin'),
  logout,
)
router.post(
  '/member/logout',
  requireAuth,
  requireRole('member'),
  logout,
)
router.post(
  '/hospital/logout',
  requireAuth,
  requireRole('hospital'),
  logout,
)
router.get(
  '/admin/me',
  requireAuth,
  requireRole('admin'),
  getProfile,
)
router.get(
  '/member/me',
  requireAuth,
  requireRole('member'),
  getProfile,
)
router.put(
  '/member/profile',
  requireAuth,
  requireRole('member'),
  [
    body('name').isString().trim().isLength({ min: 2, max: 100 }),
    body('phone').optional({ checkFalsy: true }).isString().trim().isLength({ min: 7, max: 20 }),
    body('memberType').isIn(['donor', 'recipient', 'both']),
    body('bloodGroup').optional({ checkFalsy: true }).isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
    body('city').optional({ checkFalsy: true }).isString().trim().isLength({ max: 100 }),
    body('locality').optional({ checkFalsy: true }).isString().trim().isLength({ max: 100 }),
  ],
  updateMemberProfile,
)
router.get(
  '/hospital/me',
  requireAuth,
  requireRole('hospital'),
  getProfile,
)

module.exports = router
