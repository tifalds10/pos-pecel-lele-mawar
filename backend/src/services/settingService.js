import * as settingRepository from '../repositories/settingRepository.js'
import ApiError from '../utils/ApiError.js'

const settingKeys = [
  'store_name',
  'store_address',
  'qris_image_path',
  'receipt_footer',
]
const settingKeySet = new Set(settingKeys)

export async function getSettings() {
  const rows = await settingRepository.findAllSettings()
  const savedSettings = Object.fromEntries(
    rows
      .filter(({ setting_key: settingKey }) => settingKeySet.has(settingKey))
      .map(({ setting_key: settingKey, setting_value: settingValue }) => [settingKey, settingValue]),
  )
  const missingSettings = settingKeys.filter((settingKey) => !(settingKey in savedSettings))

  if (missingSettings.length > 0) {
    throw new ApiError(500, 'Pengaturan toko belum lengkap.', {
      errorCode: 'STORE_SETTINGS_INCOMPLETE',
      details: missingSettings,
    })
  }

  return savedSettings
}

export async function updateSettings(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ApiError(400, 'Body pengaturan tidak valid.', { errorCode: 'INVALID_SETTINGS_REQUEST' })
  }

  const fields = Object.keys(payload)
  const unknownFields = fields.filter((field) => !settingKeySet.has(field))
  if (unknownFields.length > 0) {
    throw new ApiError(400, 'Terdapat field pengaturan yang tidak dikenal.', {
      errorCode: 'UNKNOWN_SETTING_FIELDS',
      details: unknownFields,
    })
  }
  if (fields.length === 0) {
    throw new ApiError(400, 'Minimal satu pengaturan harus dikirim.', {
      errorCode: 'EMPTY_SETTINGS_REQUEST',
    })
  }

  const settings = {}
  for (const field of fields) {
    const value = payload[field]
    if (typeof value !== 'string') {
      throw new ApiError(400, `${field} harus berupa teks.`, {
        errorCode: 'INVALID_SETTING_VALUE',
        details: [field],
      })
    }
    settings[field] = value.trim()
  }

  await settingRepository.saveSettings(settings)
  return getSettings()
}
