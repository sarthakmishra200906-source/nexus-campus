import { Router } from 'express'
import { ObjectId } from 'mongodb'
import { getDatabase } from '../db/mongo.js'
import { requireRoles, requireUser } from '../middleware/requireUser.js'
import {
  generateTemporaryPassword,
  hashPassword,
  normalizeEmail,
} from '../security/passwords.js'
import { resetUserPassword } from '../security/resetUserPassword.js'

const learnerRoles = ['student', 'teacher', 'batch_coordinator']
const router = Router()

function text(value, maximum) {
  return typeof value === 'string' ? value.trim().slice(0, maximum) : ''
}

function validEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function instituteAccessLinks(institute) {
  const basePath = `/institutes/${encodeURIComponent(institute.slug)}`
  return {
    loginPath: `${basePath}/login`,
    portalPath: `${basePath}/portal`,
  }
}

router.post('/registration-requests', async (request, response, next) => {
  try {
    const body = request.body ?? {}
    const application = {
      instituteName: text(body.instituteName, 160),
      contactName: text(body.contactName, 120),
      email: validEmail(body.email) ? normalizeEmail(body.email) : '',
      phone: text(body.phone, 40),
      city: text(body.city, 100),
      country: text(body.country, 100),
      website: text(body.website, 240),
      notes: text(body.notes, 1000),
    }

    if (!application.instituteName || !application.contactName || !application.email || !application.phone) {
      response.status(400).json({ error: 'Institute name, contact name, email, and phone are required.' })
      return
    }

    const database = getDatabase()
    const applications = database.collection('instituteApplications')
    const existing = await applications.findOne({ email: application.email })
    if (existing && ['pending', 'processing', 'approved'].includes(existing.status)) {
      response.status(409).json({ error: 'An application already exists for this email address.' })
      return
    }

    const now = new Date()
    if (existing) {
      await applications.updateOne(
        { _id: existing._id, status: 'rejected' },
        { $set: { ...application, status: 'pending', updatedAt: now } },
      )
    } else {
      await applications.insertOne({
        ...application,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      })
    }

    response.status(201).json({
      message: 'Your institute request was submitted for review.',
    })
  } catch (error) {
    next(error)
  }
})

router.get('/users', requireUser, requireRoles('institute_admin'), async (request, response, next) => {
  try {
    const users = await getDatabase().collection('users')
      .find(
        { instituteId: request.institute._id },
        { projection: { passwordHash: 0 } },
      )
      .sort({ createdAt: -1 })
      .toArray()

    response.json({
      users: users.map((user) => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      })),
    })
  } catch (error) {
    next(error)
  }
})

router.post('/users/:id/reset-password', requireUser, requireRoles('institute_admin'), async (request, response, next) => {
  try {
    if (!ObjectId.isValid(request.params.id)) {
      response.status(400).json({ error: 'Invalid campus account id.' })
      return
    }

    const users = getDatabase().collection('users')
    const targetUser = await users.findOne({
      _id: new ObjectId(request.params.id),
      instituteId: request.institute._id,
      role: { $in: learnerRoles },
    })
    if (!targetUser) {
      response.status(404).json({ error: 'Campus account not found.' })
      return
    }

    const password = await resetUserPassword(users, targetUser, {
      instituteId: request.institute._id,
      role: targetUser.role,
    })
    if (!password) {
      response.status(409).json({ error: 'The account changed during reset. Please try again.' })
      return
    }

    response.set('Cache-Control', 'no-store')
    response.json({
      user: {
        id: targetUser._id.toString(),
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
      },
      credentials: { email: targetUser.email, password },
      message: 'Password reset. Share this temporary password securely; it is shown only once.',
    })
  } catch (error) {
    next(error)
  }
})

router.post('/users', requireUser, requireRoles('institute_admin'), async (request, response, next) => {
  try {
    const name = text(request.body?.name, 120)
    const email = validEmail(request.body?.email)
      ? normalizeEmail(request.body.email)
      : ''
    const role = request.body?.role

    if (!name || !email || !learnerRoles.includes(role)) {
      response.status(400).json({ error: 'Enter a name, valid email, and supported campus role.' })
      return
    }

    const database = getDatabase()
    const users = database.collection('users')
    if (await users.findOne({ email })) {
      response.status(409).json({ error: 'An account already exists for this email address.' })
      return
    }

    const password = generateTemporaryPassword()
    const user = {
      name,
      email,
      passwordHash: await hashPassword(password),
      role,
      instituteId: request.institute._id,
      isActive: true,
      createdAt: new Date(),
      createdBy: request.user._id,
    }
    const result = await users.insertOne(user)

    response.status(201).json({
      user: {
        id: result.insertedId.toString(),
        name,
        email,
        role,
      },
      institute: {
        name: request.institute.name,
        slug: request.institute.slug,
        ...instituteAccessLinks(request.institute),
      },
      credentials: { email, password },
      message: 'Copy these credentials now; the temporary password is only shown once.',
    })
  } catch (error) {
    if (error.code === 11000) {
      response.status(409).json({ error: 'An account already exists for this email address.' })
      return
    }
    next(error)
  }
})

router.get('/portal', requireUser, requireRoles('institute_admin'), async (request, response, next) => {
  try {
    const institute = await getDatabase().collection('institutes').findOne({
      _id: request.institute._id,
      isActive: true,
    })
    if (!institute) {
      response.status(404).json({ error: 'Institute not found.' })
      return
    }
    response.json({
      institute: {
        id: institute._id.toString(),
        name: institute.name,
        slug: institute.slug,
        ...instituteAccessLinks(institute),
        isActive: institute.isActive,
      },
    })
  } catch (error) {
    next(error)
  }
})

export default router
