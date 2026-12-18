import * as transactionService from '../services/transactionService.js'
import { sendSuccess } from '../utils/responseHelper.js'

export async function postTransaction(req, res, next) {
  try {
    const data = await transactionService.checkout(req.user.id, req.body)
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Transaksi pembayaran berhasil diproses',
      data,
    })
  } catch (error) {
    return next(error)
  }
}

export async function getTransactions(req, res, next) {
  try {
    const { items, meta } = await transactionService.listTransactions(req.query)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Riwayat transaksi berhasil diambil',
      data: items,
      meta,
    })
  } catch (error) {
    return next(error)
  }
}

export async function getTransaction(req, res, next) {
  try {
    const data = await transactionService.getTransaction(req.params.id)
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Detail transaksi berhasil diambil',
      data,
    })
  } catch (error) {
    return next(error)
  }
}
