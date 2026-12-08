require('dotenv').config()

const http = require('http')
const app = require('./app')
const { attachRealtime } = require('./src/realtime')
const { logAudit } = require('./src/utils/auditLogger')
const {
  connectDatabase,
  disconnectDatabase,
} = require('./config/db')

const PORT = Number(process.env.PORT) || 5000
const server = http.createServer(app)
const io = attachRealtime(server)

async function startServer() {
  await connectDatabase()

  server.listen(PORT, () => {
    console.log(`LIFE DROP API listening on port ${PORT}`)
    logAudit('server.started', null, { port: PORT })
  })
}

async function shutdown(exitCode = 0) {
  console.log('Shutting down LIFE DROP API')
  logAudit('server.stopping', null)
  io.close(async () => {
    await disconnectDatabase()
    process.exit(exitCode)
  })
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

startServer().catch((error) => {
  console.error('Unable to start LIFE DROP API')
  console.error(error.message)
  process.exit(1)
})
