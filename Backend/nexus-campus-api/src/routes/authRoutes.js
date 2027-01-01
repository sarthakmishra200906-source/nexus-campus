import { Router } from 'express'
import { getDatabase } from '../db/mongo.js'
import { normalizeEmail, publicUser, verifyPassword } from '../security/passwords.js'
import { clearSession, issueSession, SESSION_COOKIE } from '../security/session.js'
import { requireUser } from '../middleware/requireUser.js'

const audienceRoles = {
  admin: ['super_admin', 'admin', 'helpdesk'],
  institute: ['institute_admin', 'student', 'teacher', 'batch_coordinator'],
}

const router = Router()

router.post('/login', async (request, response, next) => {
  try {
    const { email, password, audience, instituteSlug } = request.body ?? {}
    if (
      typeof email !== 'string'
      || typeof password !== 'string'
      || !['admin', 'institute'].includes(audience)
      || (instituteSlug !== undefined && typeof instituteSlug !== 'string')
    ) {
      response.status(400).json({ error: 'Enter your email and password.' })
      return
    }

    const database = getDatabase()
    const user = await database.collection('users').findOne({
      email: normalizeEmail(email),
      isActive: true,
    })
    const passwordMatches = user
      ? await verifyPassword(password, user.passwordHash)
      : false

    if (!user || !passwordMatches) {
      response.status(401).json({ error: 'Email or password is incorrect.' })
      return
    }
    if (!audienceRoles[audience].includes(user.role)) {
      response.status(403).json({ error: 'Use the sign-in page for your account type.' })
      return
    }

    let institute = null
    if (user.instituteId) {
      institute = await database.collection('institutes').findOne({
        _id: user.instituteId,
        isActive: true,
      })
      if (!institute) {
        response.status(403).json({ error: 'This institute does not currently have access.' })
        return
      }
    }
    if (audience === 'institute' && instituteSlug && institute?.slug !== instituteSlug) {
      response.status(403).json({ error: 'These credentials do not belong to this institute.' })
      return
    }

    issueSession(response, user, request.app.locals.config)
    response.json({ user: publicUser(user, institute) })
  } catch (error) {
    next(error)
  }
})

router.get('/me', (request, response, next) => {
  if (!request.cookies[SESSION_COOKIE]) {
    response.json({ user: null })
    return
  }
  next()
}, requireUser, (request, response) => {
  response.json({ user: request.publicUser })
})

router.post('/logout', (request, response) => {
  clearSession(response, request.app.locals.config)
  response.status(204).end()
})

export default router
