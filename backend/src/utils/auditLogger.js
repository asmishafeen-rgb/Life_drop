const fs = require('node:fs')
const path = require('node:path')
const winston = require('winston')

const logDirectory = path.resolve(__dirname, '..', '..', 'logs')
fs.mkdirSync(logDirectory, { recursive: true })

const auditLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  defaultMeta: { service: 'life-drop-api' },
  transports: [
    new winston.transports.File({
      filename: path.join(logDirectory, 'audit.log'),
    }),
    new winston.transports.Console(),
  ],
})

function logAudit(action, actor, metadata = {}) {
  auditLogger.info({
    event: action,
    actorId: actor?.id || null,
    actorRole: actor?.role || null,
    metadata,
  })
}

module.exports = { logAudit }
