const express = require('express')
const requireAuth = require('../middleware/requireAuth')
const requireRole = require('../middleware/roleMiddleware')
const {
  listActivity,
  listMessages,
} = require('../controllers/workspaceController')

const router = express.Router()

router.use(requireAuth, requireRole('admin'))
router.get('/activity', listActivity)
router.get('/messages', listMessages)

module.exports = router
