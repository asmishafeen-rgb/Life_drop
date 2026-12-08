const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const mongoose = require('mongoose')
const cookieParser = require('cookie-parser')
const {
  notFoundHandler,
  errorHandler,
} = require('./src/middleware/errorHandler')

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true, limit: '1mb' }))
app.use(cookieParser())

const authRoutes = require('./src/routes/authRoutes')
const aiRoutes = require('./src/routes/aiRoutes')
const adminRoutes = require('./src/routes/adminRoutes')
const bloodRequestRoutes = require('./src/routes/bloodRequestRoutes')
const workspaceRoutes = require('./src/routes/workspaceRoutes')

app.get('/api/health', (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1

  res.status(databaseReady ? 200 : 503).json({
    success: databaseReady,
    service: 'LIFE DROP API',
    database: databaseReady ? 'connected' : 'disconnected',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/blood-requests', bloodRequestRoutes)
app.use('/api/workspace', workspaceRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

module.exports = app
