function notFoundHandler(req, res, next) {
  const error = new Error(`Not Found - ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500

  if (process.env.NODE_ENV !== 'test') {
    console.error(error)
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? 'An unexpected server error occurred'
        : error.message,
  })
}

module.exports = {
  notFoundHandler,
  errorHandler,
}
