export function generateInvoiceNumber(dateKey, transactionId) {
  if (!/^\d{8}$/.test(dateKey)) {
    throw new TypeError('Invoice date key must use YYYYMMDD format.')
  }
  if (!Number.isSafeInteger(Number(transactionId)) || Number(transactionId) <= 0) {
    throw new TypeError('Transaction ID must be a positive safe integer.')
  }

  return `INV-${dateKey}-${String(transactionId).padStart(3, '0')}`
}
