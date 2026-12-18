import { pool } from '../config/db.js'

const userFields = `
  id,
  user_code,
  full_name,
  role_name,
  pin_hash,
  is_active
`

export async function findActiveUserByRole(roleName) {
  const [rows] = await pool.execute(
    `SELECT ${userFields}
     FROM users
     WHERE role_name = ? AND is_active = 1
     ORDER BY id ASC
     LIMIT 1`,
    [roleName],
  )

  return rows[0] ?? null
}

export async function findActiveUserById(userId) {
  const [rows] = await pool.execute(
    `SELECT ${userFields}
     FROM users
     WHERE id = ? AND is_active = 1
     LIMIT 1`,
    [userId],
  )

  return rows[0] ?? null
}
