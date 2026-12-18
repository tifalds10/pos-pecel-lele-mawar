import { testDatabaseConnection } from '../config/db.js'
import { sendSuccess } from '../utils/responseHelper.js'

export async function getHealth(_req, res, next) {
  try {
    await testDatabaseConnection()
    return sendSuccess(res, {
      statusCode: 200,
      message: 'POS Backend Service is healthy',
      data: {
        service: 'pos-pecel-lele-mawar-api',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    return next(error)
  }
}
