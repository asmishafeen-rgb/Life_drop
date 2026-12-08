const WorkspaceActivity = require('../models/WorkspaceActivity')
const WorkspaceMessage = require('../models/WorkspaceMessage')

async function listActivity(req, res, next) {
  try {
    const activity = await WorkspaceActivity.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()

    return res.json({ success: true, activity })
  } catch (error) {
    return next(error)
  }
}

async function listMessages(req, res, next) {
  try {
    const messages = await WorkspaceMessage.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    return res.json({ success: true, messages })
  } catch (error) {
    return next(error)
  }
}

module.exports = { listActivity, listMessages }
