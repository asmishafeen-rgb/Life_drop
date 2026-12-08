const test = require('node:test')
const assert = require('node:assert/strict')
const express = require('express')
const jwt = require('jsonwebtoken')
const { verifyAdminAccessToken } = require('../src/realtime')
const workspaceRoutes = require('../src/routes/workspaceRoutes')

process.env.JWT_ACCESS_SECRET = 'test-access-secret-for-workspace'

test('workspace socket accepts signed administrator access tokens', () => {
  const token = jwt.sign(
    { role: 'admin' },
    process.env.JWT_ACCESS_SECRET,
    { subject: 'admin-123', expiresIn: '5m' },
  )

  assert.equal(verifyAdminAccessToken(token).sub, 'admin-123')
})

test('workspace socket rejects non-admin and refresh tokens', () => {
  const memberToken = jwt.sign(
    { role: 'member' },
    process.env.JWT_ACCESS_SECRET,
    { subject: 'member-123', expiresIn: '5m' },
  )
  const refreshToken = jwt.sign(
    { role: 'admin', tokenType: 'refresh' },
    process.env.JWT_ACCESS_SECRET,
    { subject: 'admin-123', expiresIn: '5m' },
  )

  assert.throws(() => verifyAdminAccessToken(memberToken), /Administrator access required/)
  assert.throws(() => verifyAdminAccessToken(refreshToken), /Administrator access required/)
})

test('workspace history API rejects unauthenticated and non-admin requests', async (t) => {
  const app = express()
  app.use('/api/workspace', workspaceRoutes)
  app.use((error, req, res, next) => {
    res.status(error.statusCode || 500).json({ message: error.message })
  })
  const server = app.listen(0)
  t.after(() => new Promise((resolve) => server.close(resolve)))
  await new Promise((resolve) => server.once('listening', resolve))

  const address = server.address()
  const memberToken = jwt.sign(
    { role: 'member' },
    process.env.JWT_ACCESS_SECRET,
    { subject: 'member-456', expiresIn: '5m' },
  )

  const anonymousResponse = await fetch(`http://127.0.0.1:${address.port}/api/workspace/activity`)
  const memberResponse = await fetch(`http://127.0.0.1:${address.port}/api/workspace/messages`, {
    headers: { Authorization: `Bearer ${memberToken}` },
  })

  assert.equal(anonymousResponse.status, 401)
  assert.equal(memberResponse.status, 403)
})
