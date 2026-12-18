import cors from 'cors'
import express from 'express'
import morgan from 'morgan'
import { env } from './config/env.js'
import { globalErrorHandler, notFoundHandler } from './middleware/errorHandler.js'
import apiRouter from './routes/index.js'

const app = express()

app.use(cors({ origin: env.corsOrigin }))
app.use(express.json())
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'))
app.use('/api/v1', apiRouter)
app.use(notFoundHandler)
app.use(globalErrorHandler)

export default app
