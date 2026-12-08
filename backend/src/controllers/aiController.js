const { validationResult } = require('express-validator')
const { summarizeTask } = require('../utils/taskSummarizer')
const { chatWithAssistant } = require('../utils/chatAssistant')

async function summarizeTaskRequest(req, res, next) {
  const validationErrors = validationResult(req)
  if (!validationErrors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Task text must be between 10 and 5000 characters',
      errors: validationErrors.array(),
    })
  }

  try {
    const summary = await summarizeTask(req.body.text.trim())
    return res.json({
      success: true,
      summary,
    })
  } catch (error) {
    return next(error)
  }
}

async function chatRequest(req, res, next) {
  const validationErrors = validationResult(req)
  if (!validationErrors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Message must be between 1 and 1000 characters',
      errors: validationErrors.array(),
    })
  }

  try {
    const reply = await chatWithAssistant(
      req.body.message.trim(),
      Array.isArray(req.body.history) ? req.body.history : [],
    )
    return res.json({ success: true, reply })
  } catch (error) {
    return next(error)
  }
}

module.exports = { summarizeTaskRequest, chatRequest }
