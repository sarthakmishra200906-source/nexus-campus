import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import authRoutes from './routes/authRoutes.js'
import contentRoutes from './routes/contentRoutes.js'
import instituteRoutes from './routes/instituteRoutes.js'
import passwordResetRoutes from './routes/passwordResetRoutes.js'
import superAdminRoutes from './routes/superAdminRoutes.js'

export function createApp(config) {
  const app = express()
  app.locals.config = config

  app.disable('x-powered-by')
  app.use(helmet())
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' })
  })
  app.use('/api/auth', authRoutes)
  app.use('/api/password-resets', passwordResetRoutes)
  app.use('/api/institute', instituteRoutes)
  app.use('/api/super-admin', superAdminRoutes)
  app.use('/api', contentRoutes)

  app.use((error, _request, response, _next) => {
    if (error.type === 'entity.parse.failed') {
      response.status(400).json({ error: 'Request body must contain valid JSON.' })
      return
    }
    console.error(error)
    response.status(500).json({ error: 'An unexpected server error occurred.' })
  })

  return app
}
