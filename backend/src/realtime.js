const jwt = require('jsonwebtoken')
const { Server } = require('socket.io')
const Admin = require('./models/Admin')
const { logAudit } = require('./utils/auditLogger')
const {
  ADMIN_WORKSPACE_ROOM,
  createWorkspaceMessage,
  setWorkspaceSocketServer,
} = require('./utils/workspaceService')

function verifyAdminAccessToken(token) {
  const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET)

  if (
    typeof payload.sub !== 'string' ||
    payload.role !== 'admin' ||
    payload.tokenType
  ) {
    throw new Error('Administrator access required')
  }

  return payload
}

function attachRealtime(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  })

  setWorkspaceSocketServer(io)

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.accessToken
      if (typeof token !== 'string' || !token) {
        throw new Error('Authentication required')
      }

      const payload = verifyAdminAccessToken(token)
      const admin = await Admin.findById(payload.sub).select('name isActive').exec()

      if (!admin || !admin.isActive) {
        throw new Error('Administrator account is inactive')
      }

      socket.data.user = {
        id: String(admin._id),
        name: admin.name,
        role: 'admin',
      }
      return next()
    } catch (error) {
      logAudit('workspace.socket.authentication_failed', null, {
        errorName: error.name,
      })
      return next(new Error('Authentication required'))
    }
  })

  io.on('connection', (socket) => {
    const actor = socket.data.user
    socket.join(ADMIN_WORKSPACE_ROOM)
    logAudit('workspace.socket.connected', actor)

    socket.on('workspace:message:send', async (payload, acknowledge) => {
      if (typeof acknowledge !== 'function') return

      const message =
        payload && typeof payload.message === 'string'
          ? payload.message.trim()
          : ''
      if (!message || message.length > 1000) {
        acknowledge({
          success: false,
          message: 'Messages must be between 1 and 1000 characters.',
        })
        return
      }

      try {
        const savedMessage = await createWorkspaceMessage({
          senderId: actor.id,
          senderName: actor.name,
          message,
        })
        acknowledge({ success: true, message: savedMessage })
      } catch (error) {
        logAudit('workspace.message.failed', actor, {
          errorName: error.name,
        })
        acknowledge({
          success: false,
          message: 'Unable to send your message. Please try again.',
        })
      }
    })

    socket.on('disconnect', (reason) => {
      logAudit('workspace.socket.disconnected', actor, { reason })
    })
  })

  return io
}

module.exports = { attachRealtime, verifyAdminAccessToken }
