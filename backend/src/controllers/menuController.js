import * as menuService from '../services/menuService.js'
import { sendSuccess } from '../utils/responseHelper.js'

export async function getMenus(req, res, next) {
  try {
    const { items, total } = await menuService.listMenus(req.query)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Daftar menu berhasil diambil',
      data: items,
      meta: { total },
    })
  } catch (error) {
    return next(error)
  }
}

export async function postMenu(req, res, next) {
  try {
    const data = await menuService.addMenu(req.body)
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Menu baru berhasil ditambahkan',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function putMenu(req, res, next) {
  try {
    const data = await menuService.editMenu(req.params.id, req.body)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Menu berhasil diperbarui',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function deleteMenu(req, res, next) {
  try {
    const data = await menuService.removeMenu(req.params.id)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Menu berhasil dihapus',
      data,
    })
  } catch (error) {
    return next(error)
  }
}
