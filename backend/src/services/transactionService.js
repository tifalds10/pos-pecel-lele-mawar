import * as transactionRepository from '../repositories/transactionRepository.js'
import { generateInvoiceNumber } from '../utils/invoiceGenerator.js'
import ApiError from '../utils/ApiError.js'

const orderTypes = new Set(['Dine-In', 'Takeaway'])
const paymentMethods = new Set(['Tunai', 'QRIS'])
const checkoutFields = new Set([
  'customer_label',
  'order_type',
  'payment_method',
  'discount_amount',
  'cash_received',
  'notes_text',
  'items',
])
const itemFields = new Set(['menu_item_id', 'quantity_value', 'item_note'])
const maxDecimalCents = 999999999999n

function invalidRequest(message, details = []) {
  return new ApiError(400, message, {
    errorCode: 'INVALID_TRANSACTION_REQUEST',
    details,
  })
}

function validateObject(value, message) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw invalidRequest(message)
  }
}

function rejectUnknownFields(value, allowedFields, message) {
  const unknownFields = Object.keys(value).filter((field) => !allowedFields.has(field))
  if (unknownFields.length > 0) throw invalidRequest(message, unknownFields)
}

function validateString(value, field, maxLength, fallback) {
  const candidate = value === undefined ? fallback : value
  if (candidate === null && fallback === null) return null
  if (typeof candidate !== 'string') {
    throw invalidRequest(`${field} harus berupa teks.`, [field])
  }

  const normalized = candidate.trim()
  if (normalized.length === 0 || normalized.length > maxLength) {
    throw invalidRequest(`${field} tidak valid.`, [field])
  }
  return normalized
}

function parseAmountToCents(value, field, fallback = 0) {
  const amount = value === undefined ? fallback : value
  if (
    typeof amount !== 'number'
    || !Number.isFinite(amount)
    || amount < 0
    || amount > 9999999999.99
    || Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-8
  ) {
    throw invalidRequest(`${field} harus berupa nominal non-negatif dengan maksimal 2 angka desimal.`, [field])
  }

  const [whole, fraction] = amount.toFixed(2).split('.')
  return BigInt(whole) * 100n + BigInt(fraction)
}

function centsToDatabaseAmount(cents) {
  const whole = cents / 100n
  const fraction = String(cents % 100n).padStart(2, '0')
  return `${whole}.${fraction}`
}

function centsToResponseAmount(cents) {
  return Number(cents) / 100
}

function validateId(value, field) {
  if (!Number.isSafeInteger(value) || value <= 0 || value > 4294967295) {
    throw invalidRequest(`${field} harus berupa ID positif yang valid.`, [field])
  }
  return value
}

function validateCheckout(payload) {
  validateObject(payload, 'Body transaksi harus berupa objek JSON.')
  rejectUnknownFields(payload, checkoutFields, 'Terdapat field transaksi yang tidak dikenal.')

  const customerLabel = validateString(
    payload.customer_label,
    'customer_label',
    100,
    'Pelanggan Umum',
  )
  const orderType = payload.order_type === undefined ? 'Dine-In' : payload.order_type
  if (!orderTypes.has(orderType)) {
    throw invalidRequest('order_type harus Dine-In atau Takeaway.', ['order_type'])
  }

  const paymentMethod = payload.payment_method === undefined ? 'Tunai' : payload.payment_method
  if (!paymentMethods.has(paymentMethod)) {
    throw invalidRequest('payment_method harus Tunai atau QRIS.', ['payment_method'])
  }

  const discountCents = parseAmountToCents(payload.discount_amount, 'discount_amount')
  const receivedCents = parseAmountToCents(payload.cash_received, 'cash_received')
  const notesText = validateString(payload.notes_text, 'notes_text', 255, null)

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    throw invalidRequest('items harus berupa daftar yang berisi minimal satu item.', ['items'])
  }

  const items = payload.items.map((item, index) => {
    validateObject(item, `Item ke-${index + 1} tidak valid.`)
    rejectUnknownFields(item, itemFields, `Item ke-${index + 1} memiliki field yang tidak dikenal.`)

    const menuItemId = validateId(item.menu_item_id, `items[${index}].menu_item_id`)
    const quantity = item.quantity_value
    if (!Number.isSafeInteger(quantity) || quantity <= 0 || quantity > 4294967295) {
      throw invalidRequest(
        `items[${index}].quantity_value harus berupa bilangan bulat positif.`,
        [`items[${index}].quantity_value`],
      )
    }
    const itemNote = validateString(item.item_note, `items[${index}].item_note`, 150, null)

    return {
      menu_item_id: menuItemId,
      quantity_value: quantity,
      item_note: itemNote,
    }
  })

  return {
    customer_label: customerLabel,
    order_type: orderType,
    payment_method: paymentMethod,
    discountCents,
    receivedCents,
    notes_text: notesText,
    items,
  }
}

function parseTransactionId(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    throw new ApiError(400, 'ID transaksi tidak valid.', { errorCode: 'INVALID_TRANSACTION_ID' })
  }
  const transactionId = Number(value)
  if (!Number.isSafeInteger(transactionId) || transactionId > 4294967295) {
    throw new ApiError(400, 'ID transaksi tidak valid.', { errorCode: 'INVALID_TRANSACTION_ID' })
  }
  return transactionId
}

function parseDate(value, field) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ApiError(400, `${field} harus menggunakan format YYYY-MM-DD.`, {
      errorCode: 'INVALID_TRANSACTION_FILTER',
      details: [field],
    })
  }

  const parsed = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new ApiError(400, `${field} bukan tanggal yang valid.`, {
      errorCode: 'INVALID_TRANSACTION_FILTER',
      details: [field],
    })
  }
  return value
}

function validateListFilters(query) {
  const allowedFields = new Set(['start_date', 'end_date', 'payment_method'])
  rejectUnknownFields(query, allowedFields, 'Terdapat filter transaksi yang tidak dikenal.')

  const startDate = query.start_date === undefined
    ? undefined
    : parseDate(query.start_date, 'start_date')
  const endDate = query.end_date === undefined
    ? undefined
    : parseDate(query.end_date, 'end_date')
  if (startDate && endDate && startDate > endDate) {
    throw new ApiError(400, 'start_date tidak boleh melebihi end_date.', {
      errorCode: 'INVALID_TRANSACTION_FILTER',
      details: ['start_date', 'end_date'],
    })
  }

  const paymentMethod = query.payment_method
  if (paymentMethod !== undefined && !paymentMethods.has(paymentMethod)) {
    throw new ApiError(400, 'payment_method harus Tunai atau QRIS.', {
      errorCode: 'INVALID_TRANSACTION_FILTER',
      details: ['payment_method'],
    })
  }

  return { startDate, endDate, paymentMethod }
}

export async function checkout(userId, payload) {
  const cashierUserId = validateId(userId, 'cashier_user_id')
  const input = validateCheckout(payload)

  return transactionRepository.withCheckoutTransaction(async (repository) => {
    const menuIds = [...new Set(input.items.map((item) => item.menu_item_id))]
    const databaseMenus = await repository.findCheckoutMenus(menuIds)
    const menusById = new Map(databaseMenus.map((menu) => [menu.id, menu]))
    const unavailableItems = input.items.filter((item) => {
      const menu = menusById.get(item.menu_item_id)
      return !menu || !menu.is_available
    })
    if (unavailableItems.length > 0) {
      throw new ApiError(422, 'Satu atau lebih menu tidak ditemukan atau sedang tidak tersedia.', {
        errorCode: 'MENU_NOT_AVAILABLE',
        details: unavailableItems.map((item) => item.menu_item_id),
      })
    }

    let subtotalCents = 0n
    const transactionItems = input.items.map((item) => {
      const menu = menusById.get(item.menu_item_id)
      const unitPriceCents = parseAmountToCents(menu.unit_price, 'unit_price')
      const lineTotalCents = unitPriceCents * BigInt(item.quantity_value)
      subtotalCents += lineTotalCents

      return {
        menu_item_id: item.menu_item_id,
        menu_name_snapshot: menu.menu_name,
        unit_price_snapshot: centsToDatabaseAmount(unitPriceCents),
        quantity_value: item.quantity_value,
        line_total: centsToDatabaseAmount(lineTotalCents),
        item_note: item.item_note,
      }
    })

    if (subtotalCents > maxDecimalCents || input.discountCents > subtotalCents) {
      throw new ApiError(422, 'Diskon tidak boleh melebihi subtotal transaksi.', {
        errorCode: 'INVALID_DISCOUNT',
      })
    }

    const totalCents = subtotalCents - input.discountCents
    const cashReceivedCents = input.payment_method === 'QRIS'
      ? totalCents
      : input.receivedCents
    if (input.payment_method === 'Tunai' && cashReceivedCents < totalCents) {
      throw new ApiError(422, 'Nominal pembayaran tunai kurang dari total tagihan', {
        errorCode: 'INSUFFICIENT_PAYMENT',
      })
    }
    if (totalCents > maxDecimalCents || cashReceivedCents > maxDecimalCents) {
      throw new ApiError(422, 'Nominal transaksi melebihi batas database.', {
        errorCode: 'TRANSACTION_AMOUNT_LIMIT',
      })
    }

    const databaseTimestamp = await repository.getDatabaseTimestamp()
    const transactionId = await repository.createTransaction({
      cashier_user_id: cashierUserId,
      customer_label: input.customer_label,
      order_type: input.order_type,
      payment_method: input.payment_method,
      subtotal_amount: centsToDatabaseAmount(subtotalCents),
      discount_amount: centsToDatabaseAmount(input.discountCents),
      total_amount: centsToDatabaseAmount(totalCents),
      cash_received: centsToDatabaseAmount(cashReceivedCents),
      change_amount: centsToDatabaseAmount(cashReceivedCents - totalCents),
      notes_text: input.notes_text,
      transaction_date: databaseTimestamp.transaction_date,
    })
    const invoiceNumber = generateInvoiceNumber(databaseTimestamp.date_key, transactionId)

    await repository.setInvoiceNumber(transactionId, invoiceNumber)
    await repository.createTransactionItems(transactionId, transactionItems)

    const transaction = await repository.findTransactionById(transactionId)
    if (!transaction) {
      throw new Error('Checkout transaction was written but could not be read before commit.')
    }
    return transaction
  })
}

export async function listTransactions(query) {
  return transactionRepository.listTransactions(validateListFilters(query))
}

export async function getTransaction(id) {
  const transactionId = parseTransactionId(id)
  const transaction = await transactionRepository.findTransactionById(transactionId)
  if (!transaction) {
    throw new ApiError(404, 'Transaksi tidak ditemukan.', { errorCode: 'TRANSACTION_NOT_FOUND' })
  }
  return transaction
}
