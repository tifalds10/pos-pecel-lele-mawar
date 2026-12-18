import { Router } from 'express'
import authRouter from './authRoutes.js'
import healthRouter from './healthRoutes.js'
import menuRouter from './menuRoutes.js'
import settingRouter from './settingRoutes.js'
import transactionRouter from './transactionRoutes.js'

const apiRouter = Router()

apiRouter.use('/health', healthRouter)
apiRouter.use('/auth', authRouter)
apiRouter.use('/menus', menuRouter)
apiRouter.use('/settings', settingRouter)
apiRouter.use('/transactions', transactionRouter)

export default apiRouter
