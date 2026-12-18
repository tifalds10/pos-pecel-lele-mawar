import { pool } from '../config/db.js'

export async function findAllSettings() {
  const [rows] = await pool.execute(
    `SELECT setting_key, setting_value
     FROM store_settings
     ORDER BY setting_key ASC`,
  )

  return rows
}

export async function saveSettings(settings) {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    for (const [settingKey, settingValue] of Object.entries(settings)) {
      await connection.execute(
        `INSERT INTO store_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = ?`,
        [settingKey, settingValue, settingValue],
      )
    }

    await connection.commit()
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
