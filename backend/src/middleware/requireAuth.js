const jwt = require('jsonwebtoken')

function requireAuth(req, res, next) {
  const authorization = req.headers.authorization
  const bearerToken =
    typeof authorization === 'string' && authorization.startsWith('Bearer ')
      ? authorization.slice(7)
      : null
  const token = bearerToken

  if (!token) {
    const error = new Error('Authentication required')
    error.statusCode = 401
    return next(error)
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET)

    if (
      typeof payload.sub !== 'string' ||
      !['admin', 'member', 'hospital'].includes(payload.role)
    ) {
      const error = new Error('Invalid access token')
      error.statusCode = 401
      return next(error)
    }

    req.user = {
      id: payload.sub,
      role: payload.role,
    }
    return next()
  } catch (error) {
    error.statusCode = 401
    error.message = 'Invalid or expired access token'
    return next(error)
  }
}

module.exports = requireAuth
