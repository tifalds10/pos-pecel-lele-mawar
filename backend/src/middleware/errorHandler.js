import ApiError from '../utils/ApiError.js'
import { sendError } from '../utils/responseHelper.js'

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Rute ${req.method} ${req.originalUrl} tidak ditemukan.`, {
    errorCode: 'ROUTE_NOT_FOUND',
  }))
}

export function globalErrorHandler(error, _req, res, next) {
  if (res.headersSent) {
    return next(error)
  }

  const isInvalidJson = error.type === 'entity.parse.failed'
  const statusCode = isInvalidJson
    ? 400
    : error instanceof ApiError
      ? error.statusCode
      : 500
  const message = isInvalidJson
    ? 'Format JSON tidak valid.'
    : error instanceof ApiError
      ? error.message
      : 'Terjadi kesalahan pada server.'

  if (statusCode >= 500) {
    console.error(error)
  }

  return sendError(res, {
    statusCode,
    message,
    meta: {
      errorCode: isInvalidJson
        ? 'INVALID_JSON'
        : error instanceof ApiError
          ? error.errorCode
          : 'INTERNAL_SERVER_ERROR',
      details: error instanceof ApiError ? error.details : [],
    },
  })
}
