import * as authService from '../services/authService.js'
import { sendSuccess } from '../utils/responseHelper.js'

export async function postLogin(req, res, next) {
  try {
    const data = await authService.login(req.body)
    const roleLabel = data.user.role_name === 'owner' ? 'Owner' : 'Admin'

    return sendSuccess(res, {
      statusCode: 200,
      message: `Login berhasil sebagai ${roleLabel}`,
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function getMe(req, res, next) {
  try {
    const data = await authService.getSessionUser(req.user.id)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Profil sesi aktif berhasil diambil',
      data,
    })
  } catch (error) {
    return next(error)
  }
}
