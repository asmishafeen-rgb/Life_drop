const crypto = require('crypto')
const jwt = require('jsonwebtoken')

function signAccessToken(account, role = account.role) {
  return jwt.sign(
    { role },
    process.env.JWT_ACCESS_SECRET,
    {
      subject: String(account._id),
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    },
  )
}

function signRefreshToken(account, role = account.role) {
  return jwt.sign(
    { role, tokenType: 'refresh' },
    process.env.JWT_REFRESH_SECRET,
    {
      subject: String(account._id),
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },
  )
}

function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function verifyRefreshToken(token) {
  const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET)

  if (
    payload.tokenType !== 'refresh' ||
    !['admin', 'member', 'hospital'].includes(payload.role)
  ) {
    throw new Error('Invalid refresh token')
  }

  return payload
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  hashRefreshToken,
  verifyRefreshToken,
}
