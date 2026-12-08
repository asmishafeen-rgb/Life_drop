const mongoose = require('mongoose')

const workspaceActivitySchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
    actorName: {
      type: String,
      required: true,
      maxlength: 100,
    },
    action: {
      type: String,
      required: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: true,
      maxlength: 250,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true },
)

workspaceActivitySchema.index({ createdAt: -1 })

module.exports = mongoose.model('WorkspaceActivity', workspaceActivitySchema)
