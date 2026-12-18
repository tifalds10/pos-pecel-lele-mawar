import * as settingService from '../services/settingService.js'
import { sendSuccess } from '../utils/responseHelper.js'

export async function getSettings(_req, res, next) {
  try {
    const data = await settingService.getSettings()
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Pengaturan toko berhasil diambil',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function putSettings(req, res, next) {
  try {
    const data = await settingService.updateSettings(req.body)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Pengaturan toko berhasil diperbarui',
      data,
    })
  } catch (error) {
    return next(error)
  }
}
