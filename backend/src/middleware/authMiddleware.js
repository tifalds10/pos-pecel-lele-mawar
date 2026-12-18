import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import ApiError from '../utils/ApiError.js'

const validRoles = new Set(['admin', 'owner'])

export function authenticate(req, _res, next) {
  const authorization = req.get('authorization')
  const match = authorization?.match(/^Bearer\s+(\S+)$/i)

  if (!match) {
    return next(new ApiError(401, 'Token autentikasi diperlukan.', {
      errorCode: 'AUTHENTICATION_REQUIRED',
    }))
  }

  try {
    const payload = jwt.verify(match[1], env.jwtSecret, { algorithms: ['HS256'] })
    const userId = Number(payload.sub)

    if (
      !Number.isSafeInteger(userId)
      || userId <= 0
      || !validRoles.has(payload.role_name)
    ) {
      throw new Error('Invalid JWT claims.')
    }

    req.user = { id: userId, role_name: payload.role_name }
    return next()
  } catch {
    return next(new ApiError(401, 'Token autentikasi tidak valid atau kedaluwarsa.', {
      errorCode: 'INVALID_TOKEN',
    }))
  }
}

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Token autentikasi diperlukan.', {
        errorCode: 'AUTHENTICATION_REQUIRED',
      }))
    }
    if (!allowedRoles.includes(req.user.role_name)) {
      return next(new ApiError(403, 'Akses hanya diizinkan untuk Owner.', {
        errorCode: 'FORBIDDEN',
      }))
    }
    return next()
  }
}
