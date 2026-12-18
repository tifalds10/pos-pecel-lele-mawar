import { Router } from 'express'
import { getSettings, putSettings } from '../controllers/settingController.js'
import { authenticate, requireRole } from '../middleware/authMiddleware.js'

const settingRouter = Router()

settingRouter.get('/', authenticate, requireRole('admin', 'owner'), getSettings)
settingRouter.put('/', authenticate, requireRole('owner'), putSettings)

export default settingRouter
