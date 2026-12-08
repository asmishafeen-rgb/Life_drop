const multer = require('multer')

const allowedTypes = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(req, file, callback) {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error('Upload a PDF, JPEG, or PNG verification document')
      error.statusCode = 400
      return callback(error)
    }

    return callback(null, true)
  },
})

function uploadHospitalDocument(req, res, next) {
  upload.single('verificationDocument')(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) error.statusCode = 400
      return next(error)
    }

    return next()
  })
}

module.exports = { uploadHospitalDocument }
