const WorkspaceActivity = require('../models/WorkspaceActivity')
const WorkspaceMessage = require('../models/WorkspaceMessage')
const { logAudit } = require('./auditLogger')

const ADMIN_WORKSPACE_ROOM = 'admin-workspace'
let io

function setWorkspaceSocketServer(socketServer) {
  io = socketServer
}

async function createWorkspaceActivity({
  actorId,
  actorName,
  action,
  description,
  metadata = {},
}) {
  const activity = await WorkspaceActivity.create({
    actorId,
    actorName,
    action,
    description,
    metadata,
  })
  const payload = activity.toObject()

  logAudit(action, { id: actorId, role: 'admin' }, metadata)
  io?.to(ADMIN_WORKSPACE_ROOM).emit('workspace:activity', payload)

  return payload
}

async function createWorkspaceMessage({ senderId, senderName, message }) {
  const savedMessage = await WorkspaceMessage.create({
    senderId,
    senderName,
    message,
  })
  const payload = savedMessage.toObject()

  logAudit('workspace.message.sent', { id: senderId, role: 'admin' }, {
    messageId: String(savedMessage._id),
    length: message.length,
  })
  io?.to(ADMIN_WORKSPACE_ROOM).emit('workspace:message', payload)

  return payload
}

module.exports = {
  ADMIN_WORKSPACE_ROOM,
  createWorkspaceActivity,
  createWorkspaceMessage,
  setWorkspaceSocketServer,
}
