const express = require('express')
const rateLimit = require('express-rate-limit')
const { body } = require('express-validator')
const requireAuth = require('../middleware/requireAuth')
const requireRole = require('../middleware/roleMiddleware')
const { summarizeTaskRequest, chatRequest } = require('../controllers/aiController')

const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many messages. Please try again in 15 minutes.',
    })
  },
})

const taskSummaryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => req.user.id,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Summary limit reached. Try again in 15 minutes.',
    })
  },
})

const router = express.Router()

router.post(
  '/chat',
  chatLimiter,
  body('message').isString().trim().isLength({ min: 1, max: 1000 }),
  body('history').optional().isArray({ max: 12 }),
  chatRequest,
)

router.post(
  '/tasks/summarize',
  requireAuth,
  requireRole('admin', 'member'),
  taskSummaryLimiter,
  body('text').isString().trim().isLength({ min: 10, max: 5000 }),
  summarizeTaskRequest,
)

module.exports = router
