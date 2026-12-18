import { Router } from 'express'
import {
  deleteMenu,
  getMenus,
  postMenu,
  putMenu,
} from '../controllers/menuController.js'
import { authenticate, requireRole } from '../middleware/authMiddleware.js'

const menuRouter = Router()

menuRouter.route('/')
  .get(authenticate, requireRole('admin', 'owner'), getMenus)
  .post(authenticate, requireRole('owner'), postMenu)

menuRouter.route('/:id')
  .put(authenticate, requireRole('owner'), putMenu)
  .delete(authenticate, requireRole('owner'), deleteMenu)

export default menuRouter
