const mongoose = require('mongoose')

const workspaceMessageSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
    senderName: {
      type: String,
      required: true,
      maxlength: 100,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 1000,
    },
  },
  { timestamps: true },
)

workspaceMessageSchema.index({ createdAt: -1 })

module.exports = mongoose.model('WorkspaceMessage', workspaceMessageSchema)
