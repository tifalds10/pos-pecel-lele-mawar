export default class ApiError extends Error {
  constructor(statusCode, message, { errorCode = 'REQUEST_ERROR', details = [] } = {}) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.errorCode = errorCode
    this.details = details
    this.isOperational = true
  }
}
