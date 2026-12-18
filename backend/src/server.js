import app from './app.js'
import { pool } from './config/db.js'
import { env } from './config/env.js'

const server = app.listen(env.port, () => {
  console.log(`POS API listening on http://localhost:${env.port}`)
})

server.on('error', (error) => {
  console.error('Failed to start POS API server.', error)
  process.exitCode = 1
})

let isShuttingDown = false

async function shutdown(signal) {
  if (isShuttingDown) return
  isShuttingDown = true
  console.log(`${signal} received. Shutting down POS API server.`)

  server.close(async (serverError) => {
    try {
      await pool.end()
    } catch (databaseError) {
      console.error('Failed to close the database pool cleanly.', databaseError)
      process.exitCode = 1
    }

    if (serverError) {
      console.error('Failed to close the HTTP server cleanly.', serverError)
      process.exitCode = 1
    }
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
