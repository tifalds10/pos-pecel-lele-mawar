import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import * as userRepository from '../repositories/userRepository.js'
import ApiError from '../utils/ApiError.js'

const validRoles = new Set(['admin', 'owner'])

function toPublicUser(user) {
  return {
    id: user.id,
    user_code: user.user_code,
    full_name: user.full_name,
    role_name: user.role_name,
  }
}

export async function login(credentials) {
  if (!credentials || typeof credentials !== 'object' || Array.isArray(credentials)) {
    throw new ApiError(400, 'Body login tidak valid.', { errorCode: 'INVALID_LOGIN_REQUEST' })
  }

  const { role_name: roleName, pin } = credentials
  if (!validRoles.has(roleName)) {
    throw new ApiError(400, 'role_name harus admin atau owner.', { errorCode: 'INVALID_ROLE' })
  }

  const user = await userRepository.findActiveUserByRole(roleName)
  if (!user) {
    throw new ApiError(401, 'Kredensial tidak valid.', { errorCode: 'INVALID_CREDENTIALS' })
  }

  if (env.authPinRequired) {
    const pinIsValid = typeof pin === 'string'
      && pin.length > 0
      && await bcrypt.compare(pin, user.pin_hash)

    if (!pinIsValid) {
      throw new ApiError(401, 'Kredensial tidak valid.', { errorCode: 'INVALID_CREDENTIALS' })
    }
  }

  const publicUser = toPublicUser(user)
  const token = jwt.sign(
    { role_name: user.role_name },
    env.jwtSecret,
    {
      algorithm: 'HS256',
      expiresIn: env.jwtExpiresIn,
      subject: String(user.id),
    },
  )

  return { token, user: publicUser }
}

export async function getSessionUser(userId) {
  const user = await userRepository.findActiveUserById(userId)
  if (!user) {
    throw new ApiError(401, 'Sesi tidak lagi berlaku.', { errorCode: 'INVALID_SESSION' })
  }

  return toPublicUser(user)
}
