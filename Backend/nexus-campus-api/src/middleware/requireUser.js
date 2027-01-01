import { ObjectId } from 'mongodb'
import { getDatabase } from '../db/mongo.js'
import { SESSION_COOKIE, verifySession } from '../security/session.js'
import { publicUser } from '../security/passwords.js'

export async function requireUser(request, response, next) {
  const token = request.cookies[SESSION_COOKIE]
  if (!token) {
    response.status(401).json({ error: 'Please sign in to continue.' })
    return
  }

  try {
    const { sub, pv = 0 } = verifySession(token, request.app.locals.config)
    if (!ObjectId.isValid(sub) || !Number.isInteger(pv) || pv < 0) {
      response.status(401).json({ error: 'Your session is invalid. Please sign in again.' })
      return
    }

    const database = getDatabase()
    const user = await database.collection('users').findOne({
      _id: new ObjectId(sub),
      isActive: true,
    })
    if (!user) {
      response.status(401).json({ error: 'Your account is unavailable. Please sign in again.' })
      return
    }
    if ((user.passwordVersion ?? 0) !== pv) {
      response.status(401).json({ error: 'Your password has changed. Please sign in again.' })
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

    request.user = user
    request.publicUser = publicUser(user, institute)
    request.institute = institute
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      response.status(401).json({ error: 'Your session has expired. Please sign in again.' })
      return
    }
    next(error)
  }
}

export function requireRoles(...roles) {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      response.status(403).json({ error: 'You do not have permission to perform this action.' })
      return
    }
    next()
  }
}
