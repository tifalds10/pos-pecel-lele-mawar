import { Router } from 'express'
import {
  getTransaction,
  getTransactions,
  postTransaction,
} from '../controllers/transactionController.js'
import { authenticate, requireRole } from '../middleware/authMiddleware.js'

const transactionRouter = Router()
const cashierRoles = requireRole('admin', 'owner')

transactionRouter.route('/')
  .get(authenticate, cashierRoles, getTransactions)
  .post(authenticate, cashierRoles, postTransaction)

transactionRouter.get('/:id', authenticate, cashierRoles, getTransaction)

export default transactionRouter
