import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) })

function requiredValue(name) {
  const value = process.env[name]
  if (value === undefined || value.trim() === '') {
    throw new Error(`Environment variable ${name} is required.`)
  }
  return value
}

function positiveInteger(name, value) {
  const parsedValue = Number(value)
  if (!Number.isInteger(parsedValue) || parsedValue <= 0) {
    throw new Error(`Environment variable ${name} must be a positive integer.`)
  }
  return parsedValue
}

const nodeEnv = requiredValue('NODE_ENV')
if (!['development', 'test', 'production'].includes(nodeEnv)) {
  throw new Error('Environment variable NODE_ENV must be development, test, or production.')
}

const authPinRequiredValue = process.env.AUTH_PIN_REQUIRED ?? 'true'
if (!['true', 'false'].includes(authPinRequiredValue)) {
  throw new Error('Environment variable AUTH_PIN_REQUIRED must be true or false.')
}

const authPinRequired = authPinRequiredValue === 'true'
if (nodeEnv === 'production' && !authPinRequired) {
  throw new Error('AUTH_PIN_REQUIRED must be true in production.')
}

export const env = Object.freeze({
  port: positiveInteger('PORT', requiredValue('PORT')),
  nodeEnv,
  dbHost: requiredValue('DB_HOST'),
  dbPort: positiveInteger('DB_PORT', requiredValue('DB_PORT')),
  dbUser: requiredValue('DB_USER'),
  dbPassword: process.env.DB_PASSWORD ?? '',
  dbName: requiredValue('DB_NAME'),
  jwtSecret: requiredValue('JWT_SECRET'),
  jwtExpiresIn: requiredValue('JWT_EXPIRES_IN'),
  corsOrigin: requiredValue('CORS_ORIGIN'),
  authPinRequired,
})
