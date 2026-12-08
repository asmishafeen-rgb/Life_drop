const { validationResult } = require('express-validator')
const crypto = require('node:crypto')
const fs = require('node:fs/promises')
const path = require('node:path')
const Admin = require('../models/Admin')
const Hospital = require('../models/Hospital')
const Member = require('../models/Member')
const {
  signAccessToken,
  signRefreshToken,
  hashRefreshToken,
  verifyRefreshToken,
} = require('../utils/tokenService')
const { logAudit } = require('../utils/auditLogger')

const accountModels = {
  admin: Admin,
  member: Member,
  hospital: Hospital,
}

const hospitalDocumentDirectory = path.resolve(
  __dirname,
  '..',
  '..',
  'private-storage',
  'hospital-documents',
)

function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  }
}

function sendValidationErrors(req, res) {
  const validationErrors = validationResult(req)
  if (validationErrors.isEmpty()) return false

  res.status(400).json({
    success: false,
    message: 'Invalid request data',
    errors: validationErrors.array(),
  })
  return true
}

function createSession(account, role, res) {
  const accessToken = signAccessToken(account, role)
  const refreshToken = signRefreshToken(account, role)
  account.refreshTokenHash = hashRefreshToken(refreshToken)

  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions())
  return {
    accessToken,
    account: {
      id: account._id,
      name: account.name || account.hospitalName,
      email: account.email,
      role,
      ...(role === 'member'
        ? {
            phone: account.phone || '',
            memberType: account.memberType || 'donor',
            bloodGroup: account.bloodGroup || '',
            city: account.city || '',
            locality: account.locality || '',
          }
        : {}),
      ...(role === 'hospital'
        ? { verificationStatus: account.verificationStatus }
        : {}),
    },
  }
}

async function login(req, res, next, Model, role) {
  try {
    if (sendValidationErrors(req, res)) return

    const email = req.body.email.trim().toLowerCase()
    const account = await Model.findOne({ email }).select('+passwordHash').exec()

    if (
      !account ||
      !account.isActive ||
      !(await account.comparePassword(req.body.password))
    ) {
      const error = new Error('Invalid email or password')
      error.statusCode = 401
      throw error
    }

    const session = createSession(account, role, res)
    await account.save()
    logAudit('auth.login.succeeded', { id: account._id, role })

    return res.json({
      success: true,
      accessToken: session.accessToken,
      [role]: session.account,
    })
  } catch (error) {
    return next(error)
  }
}

function adminLogin(req, res, next) {
  return login(req, res, next, Admin, 'admin')
}

function memberLogin(req, res, next) {
  return login(req, res, next, Member, 'member')
}

function hospitalLogin(req, res, next) {
  return login(req, res, next, Hospital, 'hospital')
}

async function memberRegister(req, res, next) {
  try {
    if (sendValidationErrors(req, res)) return

    const name = req.body.name.trim()
    const email = req.body.email.trim().toLowerCase()
    const existingAccount = await Promise.all([
      Admin.exists({ email }),
      Member.exists({ email }),
      Hospital.exists({ email }),
    ])

    if (existingAccount.some(Boolean)) {
      const error = new Error('An account with this email already exists')
      error.statusCode = 409
      throw error
    }

    const member = new Member({
      name,
      email,
      phone: req.body.phone || '',
      memberType: req.body.memberType || 'donor',
      bloodGroup: req.body.bloodGroup || '',
      city: req.body.city || '',
      locality: req.body.locality || '',
    })
    await member.setPassword(req.body.password)
    const session = createSession(member, 'member', res)
    await member.save()

    return res.status(201).json({
      success: true,
      accessToken: session.accessToken,
      member: session.account,
    })
  } catch (error) {
    if (error.code === 11000) {
      error.statusCode = 409
      error.message = 'An account with this email already exists'
    }
    return next(error)
  }
}

function getDocumentExtension(file) {
  const buffer = file.buffer

  if (
    file.mimetype === 'application/pdf' &&
    buffer.subarray(0, 5).toString('ascii') === '%PDF-'
  ) {
    return '.pdf'
  }

  if (
    file.mimetype === 'image/png' &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    )
  ) {
    return '.png'
  }

  if (
    file.mimetype === 'image/jpeg' &&
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return '.jpg'
  }

  return null
}

async function hospitalRegister(req, res, next) {
  let documentPath

  try {
    if (sendValidationErrors(req, res)) return

    if (!req.file) {
      const error = new Error('A hospital verification document is required')
      error.statusCode = 400
      throw error
    }

    const extension = getDocumentExtension(req.file)
    if (!extension) {
      const error = new Error('The uploaded file content does not match PDF, JPEG, or PNG')
      error.statusCode = 400
      throw error
    }

    const email = req.body.email.trim().toLowerCase()
    const existingAccount = await Promise.all([
      Admin.exists({ email }),
      Member.exists({ email }),
      Hospital.exists({ email }),
    ])
    if (existingAccount.some(Boolean)) {
      const error = new Error('An account with this email already exists')
      error.statusCode = 409
      throw error
    }

    await fs.mkdir(hospitalDocumentDirectory, { recursive: true })
    const documentKey = `${crypto.randomUUID()}${extension}`
    documentPath = path.join(hospitalDocumentDirectory, documentKey)
    await fs.writeFile(documentPath, req.file.buffer, { flag: 'wx' })

    const hospital = new Hospital({
      hospitalName: req.body.hospitalName,
      contactName: req.body.contactName,
      email,
      phone: req.body.phone,
      locality: req.body.locality,
      city: req.body.city || '',
      postalCode: req.body.postalCode || '',
      address: req.body.address,
      licenseNumber: req.body.licenseNumber,
      verificationDocumentKey: documentKey,
    })
    await hospital.setPassword(req.body.password)
    const session = createSession(hospital, 'hospital', res)
    await hospital.save()

    return res.status(201).json({
      success: true,
      message: 'Hospital application submitted for admin verification',
      accessToken: session.accessToken,
      hospital: session.account,
    })
  } catch (error) {
    if (documentPath) {
      await fs.unlink(documentPath).catch((cleanupError) => {
        if (cleanupError.code !== 'ENOENT') {
          console.error('Unable to remove unclaimed hospital document')
        }
      })
    }
    if (error.code === 11000) {
      error.statusCode = 409
      error.message = 'An account with this email already exists'
    }
    return next(error)
  }
}

async function refreshSession(req, res, next, expectedRole) {
  try {
    const refreshToken = req.cookies.refreshToken
    if (!refreshToken) {
      const error = new Error('Refresh token required')
      error.statusCode = 401
      throw error
    }

    const payload = verifyRefreshToken(refreshToken)
    if (expectedRole && payload.role !== expectedRole) {
      const error = new Error('Invalid refresh token')
      error.statusCode = 401
      throw error
    }

    const Model = accountModels[payload.role]
    const account = await Model.findById(payload.sub)
      .select('+refreshTokenHash')
      .exec()

    if (
      !account ||
      !account.isActive ||
      account.refreshTokenHash !== hashRefreshToken(refreshToken)
    ) {
      const error = new Error('Invalid or expired refresh token')
      error.statusCode = 401
      throw error
    }

    const session = createSession(account, payload.role, res)
    await account.save()
    return res.json({
      success: true,
      accessToken: session.accessToken,
      role: payload.role,
    })
  } catch (error) {
    error.statusCode = 401
    return next(error)
  }
}

function refreshAdminSession(req, res, next) {
  return refreshSession(req, res, next, 'admin')
}

function refreshMemberSession(req, res, next) {
  return refreshSession(req, res, next, 'member')
}

function refreshHospitalSession(req, res, next) {
  return refreshSession(req, res, next, 'hospital')
}

function refreshAnySession(req, res, next) {
  return refreshSession(req, res, next)
}

async function logout(req, res, next) {
  try {
    const Model = accountModels[req.user.role]
    await Model.findByIdAndUpdate(req.user.id, { refreshTokenHash: null })
    logAudit('auth.logout.succeeded', req.user)

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth',
    })
    return res.json({ success: true, message: 'Logged out successfully' })
  } catch (error) {
    return next(error)
  }
}

async function getProfile(req, res, next) {
  try {
    const Model = accountModels[req.user.role]
    const account = await Model.findById(req.user.id).exec()

    if (!account || !account.isActive) {
      const error = new Error('Account not found')
      error.statusCode = 404
      throw error
    }

    return res.json({
      success: true,
      [req.user.role]: {
        id: account._id,
        name: account.name || account.hospitalName,
        email: account.email,
        role: account.role,
        ...(req.user.role === 'member'
          ? {
              phone: account.phone || '',
              memberType: account.memberType || 'donor',
              bloodGroup: account.bloodGroup || '',
              city: account.city || '',
              locality: account.locality || '',
            }
          : {}),
        ...(req.user.role === 'hospital'
          ? {
              hospitalName: account.hospitalName,
              contactName: account.contactName,
              phone: account.phone,
              locality: account.locality,
              city: account.city,
              postalCode: account.postalCode,
              address: account.address,
              licenseNumber: account.licenseNumber,
              verificationStatus: account.verificationStatus,
              verificationNote: account.verificationNote,
            }
          : {}),
      },
    })
  } catch (error) {
    return next(error)
  }
}

async function updateMemberProfile(req, res, next) {
  try {
    if (sendValidationErrors(req, res)) return

    const member = await Member.findById(req.user.id).exec()
    if (!member || !member.isActive) {
      const error = new Error('Account not found')
      error.statusCode = 404
      throw error
    }

    member.name = req.body.name.trim()
    member.phone = req.body.phone?.trim() || ''
    member.memberType = req.body.memberType
    member.bloodGroup = req.body.bloodGroup || ''
    member.city = req.body.city?.trim() || ''
    member.locality = req.body.locality?.trim() || ''
    await member.save()

    return res.json({
      success: true,
      member: {
        id: member._id,
        name: member.name,
        email: member.email,
        role: member.role,
        phone: member.phone,
        memberType: member.memberType,
        bloodGroup: member.bloodGroup,
        city: member.city,
        locality: member.locality,
      },
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  adminLogin,
  hospitalLogin,
  memberLogin,
  memberRegister,
  hospitalRegister,
  refreshAdminSession,
  refreshMemberSession,
  refreshHospitalSession,
  refreshAnySession,
  logout,
  getProfile,
  updateMemberProfile,
}
