import { randomBytes } from 'node:crypto'
import { pool } from '../config/db.js'

const transactionFields = `
  t.id,
  t.invoice_number,
  t.cashier_user_id,
  u.full_name AS cashier_name,
  t.customer_label,
  t.order_type,
  t.payment_method,
  t.payment_status,
  t.subtotal_amount,
  t.discount_amount,
  t.total_amount,
  t.cash_received,
  t.change_amount,
  t.notes_text,
  t.transaction_date
`

async function findTransactionByIdWith(executor, transactionId) {
  const [transactions] = await executor.execute(
    `SELECT ${transactionFields}
     FROM transactions t
     LEFT JOIN users u ON u.id = t.cashier_user_id
     WHERE t.id = ?
     LIMIT 1`,
    [transactionId],
  )

  if (transactions.length === 0) return null

  const [items] = await executor.execute(
    `SELECT
       id,
       menu_item_id,
       menu_name_snapshot,
       unit_price_snapshot,
       quantity_value,
       line_total,
       item_note
     FROM transaction_items
     WHERE transaction_id = ?
     ORDER BY id ASC`,
    [transactionId],
  )

  return { ...transactions[0], items }
}

export async function listTransactions(filters) {
  const conditions = ["t.payment_status = 'PAID'"]
  const parameters = []

  if (filters.startDate) {
    conditions.push('t.transaction_date >= ?')
    parameters.push(`${filters.startDate} 00:00:00`)
  }
  if (filters.endDate) {
    conditions.push('t.transaction_date < DATE_ADD(?, INTERVAL 1 DAY)')
    parameters.push(filters.endDate)
  }
  if (filters.paymentMethod) {
    conditions.push('t.payment_method = ?')
    parameters.push(filters.paymentMethod)
  }

  const whereClause = conditions.join(' AND ')
  const [rows] = await pool.execute(
    `SELECT
       t.id,
       t.invoice_number,
       t.cashier_user_id,
       u.full_name AS cashier_name,
       t.customer_label,
       t.order_type,
       t.payment_method,
       t.payment_status,
       t.subtotal_amount,
       t.discount_amount,
       t.total_amount,
       t.cash_received,
       t.change_amount,
       t.notes_text,
       t.transaction_date
     FROM transactions t
     LEFT JOIN users u ON u.id = t.cashier_user_id
     WHERE ${whereClause}
     ORDER BY t.transaction_date DESC, t.id DESC`,
    parameters,
  )
  const [summaryRows] = await pool.execute(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(t.total_amount), 0) AS total_revenue
     FROM transactions t
     WHERE ${whereClause}`,
    parameters,
  )

  return { items: rows, meta: summaryRows[0] }
}

export async function findTransactionById(transactionId) {
  return findTransactionByIdWith(pool, transactionId)
}

export async function withCheckoutTransaction(work) {
  const connection = await pool.getConnection()
  let transactionStarted = false

  try {
    await connection.beginTransaction()
    transactionStarted = true

    const repository = {
      async getDatabaseTimestamp() {
        const [rows] = await connection.execute(
          `SELECT
             DATE_FORMAT(CURRENT_DATE(), '%Y%m%d') AS date_key,
             DATE_FORMAT(CURRENT_TIMESTAMP(), '%Y-%m-%d %H:%i:%s') AS transaction_date`,
        )
        return rows[0]
      },

      async findCheckoutMenus(menuIds) {
        const placeholders = menuIds.map(() => '?').join(', ')
        const [rows] = await connection.execute(
          `SELECT id, menu_name, unit_price, is_available
           FROM menu_items
           WHERE id IN (${placeholders})
           FOR UPDATE`,
          menuIds,
        )
        return rows
      },

      async createTransaction(header) {
        const temporaryInvoice = `INV-TMP-${randomBytes(12).toString('hex')}`
        const [result] = await connection.execute(
          `INSERT INTO transactions (
            invoice_number,
            cashier_user_id,
            customer_label,
            order_type,
            payment_method,
            payment_status,
            subtotal_amount,
            discount_amount,
            total_amount,
            cash_received,
            change_amount,
            notes_text,
            transaction_date
          ) VALUES (?, ?, ?, ?, ?, 'PAID', ?, ?, ?, ?, ?, ?, ?)`,
          [
            temporaryInvoice,
            header.cashier_user_id,
            header.customer_label,
            header.order_type,
            header.payment_method,
            header.subtotal_amount,
            header.discount_amount,
            header.total_amount,
            header.cash_received,
            header.change_amount,
            header.notes_text,
            header.transaction_date,
          ],
        )
        return result.insertId
      },

      async setInvoiceNumber(transactionId, invoiceNumber) {
        await connection.execute(
          'UPDATE transactions SET invoice_number = ? WHERE id = ?',
          [invoiceNumber, transactionId],
        )
      },

      async createTransactionItems(transactionId, items) {
        const placeholders = items.map(() => '(?, ?, ?, ?, ?, ?, ?)').join(', ')
        const parameters = items.flatMap((item) => [
          transactionId,
          item.menu_item_id,
          item.menu_name_snapshot,
          item.unit_price_snapshot,
          item.quantity_value,
          item.line_total,
          item.item_note,
        ])

        await connection.execute(
          `INSERT INTO transaction_items (
            transaction_id,
            menu_item_id,
            menu_name_snapshot,
            unit_price_snapshot,
            quantity_value,
            line_total,
            item_note
          ) VALUES ${placeholders}`,
          parameters,
        )
      },

      async findTransactionById(transactionId) {
        return findTransactionByIdWith(connection, transactionId)
      },
    }

    const result = await work(repository)
    await connection.commit()
    transactionStarted = false
    return result
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback()
      } catch (rollbackError) {
        throw new AggregateError(
          [error, rollbackError],
          'Checkout failed and its database transaction could not be rolled back cleanly.',
        )
      }
    }
    throw error
  } finally {
    connection.release()
  }
}
