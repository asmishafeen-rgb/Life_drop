const test = require('node:test')
const assert = require('node:assert/strict')
const express = require('express')
const jwt = require('jsonwebtoken')
const requireRole = require('../src/middleware/roleMiddleware')

process.env.JWT_ACCESS_SECRET = 'test-access-secret-for-rbac'
process.env.NODE_ENV = 'test'
process.env.AI_API_KEY = ''

const aiRoutes = require('../src/routes/aiRoutes')

test('member role is rejected by an admin-only guard', () => {
  let receivedError

  requireRole('admin')(
    { user: { id: 'member-id', role: 'member' } },
    {},
    (error) => { receivedError = error },
  )

  assert.equal(receivedError.statusCode, 403)
})

test('admin role passes an admin-only guard', () => {
  let nextCalled = false

  requireRole('admin')(
    { user: { id: 'admin-id', role: 'admin' } },
    {},
    (error) => {
      assert.equal(error, undefined)
      nextCalled = true
    },
  )

  assert.equal(nextCalled, true)
})

test('member can reach the AI endpoint but is rate limited after five requests', async (t) => {
  const app = express()
  app.use(express.json())
  app.use('/api/ai', aiRoutes)
  const server = app.listen(0)
  t.after(() => new Promise((resolve) => server.close(resolve)))
  await new Promise((resolve) => server.once('listening', resolve))

  const address = server.address()
  const userId = `member-${Date.now()}`
  const token = jwt.sign(
    { role: 'member' },
    process.env.JWT_ACCESS_SECRET,
    { subject: userId, expiresIn: '5m' },
  )
  const statuses = []

  for (let requestNumber = 0; requestNumber < 6; requestNumber += 1) {
    const response = await fetch(`http://127.0.0.1:${address.port}/api/ai/tasks/summarize`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: 'Summarize the current project task.' }),
    })
    statuses.push(response.status)
  }

  assert.deepEqual(statuses, [503, 503, 503, 503, 503, 429])
})
