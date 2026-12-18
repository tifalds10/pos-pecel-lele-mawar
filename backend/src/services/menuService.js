import * as menuRepository from '../repositories/menuRepository.js'
import ApiError from '../utils/ApiError.js'

const categories = new Set(['Makanan', 'Minuman', 'Tambahan'])
const createFields = new Set([
  'menu_name',
  'category_name',
  'description_text',
  'unit_price',
  'image_url',
  'is_favorite',
  'is_available',
])
const updateFields = createFields
const maxUnitPrice = 9999999999.99

function invalidMenu(message, details = []) {
  return new ApiError(400, message, {
    errorCode: 'INVALID_MENU_DATA',
    details,
  })
}

function requireObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw invalidMenu('Body menu harus berupa objek JSON.')
  }
}

function validateFields(payload, allowedFields) {
  const unknownFields = Object.keys(payload).filter((field) => !allowedFields.has(field))
  if (unknownFields.length > 0) {
    throw invalidMenu('Terdapat field menu yang tidak dikenal.', unknownFields)
  }
}

function validateText(value, field, maxLength, { nullable = false, required = false } = {}) {
  if (value === undefined) {
    if (required) throw invalidMenu(`${field} wajib diisi.`, [field])
    return undefined
  }
  if (value === null && nullable) return null
  if (typeof value !== 'string') {
    throw invalidMenu(`${field} harus berupa teks.`, [field])
  }

  const normalized = value.trim()
  if ((required && normalized.length === 0) || normalized.length > maxLength) {
    throw invalidMenu(`${field} tidak valid.`, [field])
  }
  return normalized
}

function validateCategory(value, fallback) {
  const category = value === undefined ? fallback : value
  if (typeof category !== 'string' || !categories.has(category)) {
    throw invalidMenu('category_name harus Makanan, Minuman, atau Tambahan.', ['category_name'])
  }
  return category
}

function validatePrice(value) {
  if (
    typeof value !== 'number'
    || !Number.isFinite(value)
    || value <= 0
    || value > maxUnitPrice
    || Math.abs(value * 100 - Math.round(value * 100)) > 1e-8
  ) {
    throw invalidMenu('unit_price harus berupa angka positif dengan maksimal 2 angka desimal.', ['unit_price'])
  }
  return value
}

function validateFlag(value, field, fallback) {
  if (value === undefined) return fallback
  if (value === true || value === 1 || value === '1') return 1
  if (value === false || value === 0 || value === '0') return 0
  throw invalidMenu(`${field} harus bernilai 0 atau 1.`, [field])
}

function validateMenuId(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    throw new ApiError(400, 'ID menu tidak valid.', { errorCode: 'INVALID_MENU_ID' })
  }
  const menuId = Number(value)
  if (!Number.isSafeInteger(menuId) || menuId > 4294967295) {
    throw new ApiError(400, 'ID menu tidak valid.', { errorCode: 'INVALID_MENU_ID' })
  }
  return menuId
}

function validateListFilters(query) {
  const unknownFields = Object.keys(query).filter(
    (field) => !['category', 'search', 'available_only'].includes(field),
  )
  if (unknownFields.length > 0) {
    throw new ApiError(400, 'Terdapat filter menu yang tidak dikenal.', {
      errorCode: 'INVALID_MENU_FILTER',
      details: unknownFields,
    })
  }

  let category
  if (query.category !== undefined && query.category !== 'Semua') {
    if (!categories.has(query.category)) {
      throw new ApiError(400, 'category tidak valid.', {
        errorCode: 'INVALID_MENU_FILTER',
        details: ['category'],
      })
    }
    category = query.category
  }

  let search
  if (query.search !== undefined) {
    if (typeof query.search !== 'string' || query.search.trim().length > 120) {
      throw new ApiError(400, 'search tidak valid.', {
        errorCode: 'INVALID_MENU_FILTER',
        details: ['search'],
      })
    }
    search = query.search.trim()
  }

  let availableOnly = false
  if (query.available_only !== undefined) {
    if (query.available_only === 'true') availableOnly = true
    else if (query.available_only !== 'false') {
      throw new ApiError(400, 'available_only harus true atau false.', {
        errorCode: 'INVALID_MENU_FILTER',
        details: ['available_only'],
      })
    }
  }

  return { category, search, availableOnly }
}

export async function listMenus(query) {
  const filters = validateListFilters(query)
  const [items, total] = await Promise.all([
    menuRepository.findMenus(filters),
    menuRepository.countMenus(filters),
  ])
  return { items, total }
}

export async function addMenu(payload) {
  requireObject(payload)
  validateFields(payload, createFields)

  const menu = {
    menu_name: validateText(payload.menu_name, 'menu_name', 120, { required: true }),
    category_name: validateCategory(payload.category_name, 'Makanan'),
    description_text: validateText(payload.description_text, 'description_text', 255, { nullable: true }) ?? null,
    unit_price: validatePrice(payload.unit_price),
    image_url: validateText(payload.image_url, 'image_url', 500, { nullable: true }) ?? null,
    is_favorite: validateFlag(payload.is_favorite, 'is_favorite', 0),
    is_available: validateFlag(payload.is_available, 'is_available', 1),
  }

  return menuRepository.createMenu(menu)
}

export async function editMenu(id, payload) {
  const menuId = validateMenuId(id)
  requireObject(payload)
  validateFields(payload, updateFields)

  const changes = {}
  for (const [field, value] of Object.entries(payload)) {
    if (field === 'menu_name') {
      changes.menu_name = validateText(value, field, 120, { required: true })
    } else if (field === 'category_name') {
      changes.category_name = validateCategory(value)
    } else if (field === 'description_text') {
      changes.description_text = validateText(value, field, 255, { nullable: true })
    } else if (field === 'unit_price') {
      changes.unit_price = validatePrice(value)
    } else if (field === 'image_url') {
      changes.image_url = validateText(value, field, 500, { nullable: true })
    } else if (field === 'is_favorite' || field === 'is_available') {
      changes[field] = validateFlag(value, field)
    }
  }

  if (Object.keys(changes).length === 0) {
    throw invalidMenu('Minimal satu field menu harus dikirim.')
  }

  const menu = await menuRepository.updateMenu(menuId, changes)
  if (!menu) {
    throw new ApiError(404, 'Menu tidak ditemukan.', { errorCode: 'MENU_NOT_FOUND' })
  }
  return menu
}

export async function removeMenu(id) {
  const menuId = validateMenuId(id)
  const deleted = await menuRepository.deleteMenu(menuId)
  if (!deleted) {
    throw new ApiError(404, 'Menu tidak ditemukan.', { errorCode: 'MENU_NOT_FOUND' })
  }
  return { id: menuId }
}
