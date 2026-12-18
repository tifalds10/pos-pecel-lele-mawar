import { randomBytes } from 'node:crypto'
import { pool } from '../config/db.js'

const menuFields = `
  id,
  menu_code,
  menu_name,
  category_name,
  description_text,
  unit_price,
  image_url,
  is_favorite,
  is_available
`

export async function findMenus({ category, search, availableOnly }) {
  const conditions = []
  const parameters = []

  if (category) {
    conditions.push('category_name = ?')
    parameters.push(category)
  }
  if (search) {
    conditions.push("(menu_name LIKE ? OR COALESCE(description_text, '') LIKE ?)")
    const searchTerm = `%${search}%`
    parameters.push(searchTerm, searchTerm)
  }
  if (availableOnly) {
    conditions.push('is_available = 1')
  }

  const whereClause = conditions.length > 0
    ? `WHERE ${conditions.join(' AND ')}`
    : ''
  const [rows] = await pool.execute(
    `SELECT ${menuFields}
     FROM menu_items
     ${whereClause}
     ORDER BY category_name ASC, menu_name ASC, id ASC`,
    parameters,
  )

  return rows
}

export async function countMenus({ category, search, availableOnly }) {
  const conditions = []
  const parameters = []

  if (category) {
    conditions.push('category_name = ?')
    parameters.push(category)
  }
  if (search) {
    conditions.push("(menu_name LIKE ? OR COALESCE(description_text, '') LIKE ?)")
    const searchTerm = `%${search}%`
    parameters.push(searchTerm, searchTerm)
  }
  if (availableOnly) {
    conditions.push('is_available = 1')
  }

  const whereClause = conditions.length > 0
    ? `WHERE ${conditions.join(' AND ')}`
    : ''
  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM menu_items
     ${whereClause}`,
    parameters,
  )

  return rows[0].total
}

export async function findMenuById(menuId) {
  const [rows] = await pool.execute(
    `SELECT ${menuFields}
     FROM menu_items
     WHERE id = ?
     LIMIT 1`,
    [menuId],
  )

  return rows[0] ?? null
}

export async function createMenu(menu) {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const temporaryCode = `MNU-TMP-${randomBytes(12).toString('hex')}`
    const [insertResult] = await connection.execute(
      `INSERT INTO menu_items (
        menu_code,
        menu_name,
        category_name,
        description_text,
        unit_price,
        image_url,
        is_favorite,
        is_available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        temporaryCode,
        menu.menu_name,
        menu.category_name,
        menu.description_text,
        menu.unit_price,
        menu.image_url,
        menu.is_favorite,
        menu.is_available,
      ],
    )

    const menuId = insertResult.insertId
    const menuCode = `MNU-${String(menuId).padStart(3, '0')}`
    await connection.execute(
      'UPDATE menu_items SET menu_code = ? WHERE id = ?',
      [menuCode, menuId],
    )

    const [rows] = await connection.execute(
      `SELECT ${menuFields}
       FROM menu_items
       WHERE id = ?
       LIMIT 1`,
      [menuId],
    )

    await connection.commit()
    return rows[0]
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

const updateColumns = {
  menu_name: 'menu_name',
  category_name: 'category_name',
  description_text: 'description_text',
  unit_price: 'unit_price',
  image_url: 'image_url',
  is_favorite: 'is_favorite',
  is_available: 'is_available',
}

export async function updateMenu(menuId, changes) {
  const entries = Object.entries(changes)
  const assignments = entries.map(([field]) => `${updateColumns[field]} = ?`)
  const parameters = entries.map(([, value]) => value)

  await pool.execute(
    `UPDATE menu_items
     SET ${assignments.join(', ')}
     WHERE id = ?`,
    [...parameters, menuId],
  )

  return findMenuById(menuId)
}

export async function deleteMenu(menuId) {
  const [result] = await pool.execute(
    'DELETE FROM menu_items WHERE id = ?',
    [menuId],
  )

  return result.affectedRows > 0
}
