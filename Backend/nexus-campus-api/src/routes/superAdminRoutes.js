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

const staffRoles = ['super_admin', 'admin', 'helpdesk']
const router = Router()
router.use(requireUser, requireRoles('super_admin'))

function serializeApplication(application) {
  return {
    id: application._id.toString(),
    instituteName: application.instituteName,
    contactName: application.contactName,
    email: application.email,
    phone: application.phone,
    city: application.city,
    country: application.country,
    website: application.website,
    notes: application.notes,
    status: application.status,
    createdAt: application.createdAt,
  }
}

function serializeInstitute(institute) {
  const basePath = `/institutes/${encodeURIComponent(institute.slug)}`
  return {
    id: institute._id.toString(),
    name: institute.name,
    slug: institute.slug,
    loginPath: `${basePath}/login`,
    portalPath: `${basePath}/portal`,
    contactEmail: institute.contactEmail,
    isActive: institute.isActive,
    createdAt: institute.createdAt,
  }
}

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  }
}

function slugBase(name) {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'institute'
}

async function uniqueSlug(institutes, name) {
  const base = slugBase(name)
  let slug = base
  let suffix = 2
  while (await institutes.findOne({ slug })) {
    slug = `${base}-${suffix}`
    suffix += 1
  }
  return slug
}

router.get('/institute-requests', async (request, response, next) => {
  try {
    const status = ['pending', 'approved', 'rejected'].includes(request.query.status)
      ? request.query.status
      : 'pending'
    const applications = await getDatabase().collection('instituteApplications')
      .find({ status })
      .sort({ createdAt: 1 })
      .toArray()
    response.json({ applications: applications.map(serializeApplication) })
  } catch (error) {
    next(error)
  }
})

router.post('/institute-requests/:id/approve', async (request, response, next) => {
  if (!ObjectId.isValid(request.params.id)) {
    response.status(400).json({ error: 'Invalid application id.' })
    return
  }

  const database = getDatabase()
  const applications = database.collection('instituteApplications')
  const institutes = database.collection('institutes')
  const users = database.collection('users')
  const applicationId = new ObjectId(request.params.id)
  let instituteId = null
  let userId = null

  try {
    const application = await applications.findOneAndUpdate(
      { _id: applicationId, status: 'pending' },
      { $set: { status: 'processing', updatedAt: new Date() } },
      { returnDocument: 'after' },
    )
    if (!application) {
      response.status(409).json({ error: 'This request is no longer pending.' })
      return
    }
    if (await users.findOne({ email: application.email })) {
      await applications.updateOne(
        { _id: applicationId, status: 'processing' },
        { $set: { status: 'pending', updatedAt: new Date() } },
      )
      response.status(409).json({ error: 'An account already exists for the applicant email.' })
      return
    }

    const slug = await uniqueSlug(institutes, application.instituteName)
    const now = new Date()
    const institute = {
      name: application.instituteName,
      slug,
      contactEmail: application.email,
      contactName: application.contactName,
      phone: application.phone,
      city: application.city,
      country: application.country,
      website: application.website,
      isActive: true,
      applicationId,
      createdAt: now,
      createdBy: request.user._id,
    }
    const instituteResult = await institutes.insertOne(institute)
    instituteId = instituteResult.insertedId

    const password = generateTemporaryPassword()
    const user = {
      name: application.contactName,
      email: application.email,
      passwordHash: await hashPassword(password),
      role: 'institute_admin',
      instituteId,
      isActive: true,
      createdAt: now,
      createdBy: request.user._id,
    }
    const userResult = await users.insertOne(user)
    userId = userResult.insertedId

    await applications.updateOne(
      { _id: applicationId, status: 'processing' },
      {
        $set: {
          status: 'approved',
          instituteId,
          reviewedBy: request.user._id,
          reviewedAt: now,
          updatedAt: now,
        },
      },
    )

    response.set('Cache-Control', 'no-store')
    response.json({
      institute: serializeInstitute({ ...institute, _id: instituteId }),
      credentials: { email: application.email, password },
      message: 'Institute approved. Copy the initial credentials now; the password is only shown once.',
    })
  } catch (error) {
    if (userId) await users.deleteOne({ _id: userId })
    if (instituteId) await institutes.deleteOne({ _id: instituteId })
    await applications.updateOne(
      { _id: applicationId, status: 'processing' },
      { $set: { status: 'pending', updatedAt: new Date() } },
    )
    if (error.code === 11000) {
      response.status(409).json({ error: 'A matching institute or account already exists.' })
      return
    }
    next(error)
  }
})

router.post('/institute-requests/:id/reject', async (request, response, next) => {
  try {
    if (!ObjectId.isValid(request.params.id)) {
      response.status(400).json({ error: 'Invalid application id.' })
      return
    }
    const result = await getDatabase().collection('instituteApplications').updateOne(
      { _id: new ObjectId(request.params.id), status: 'pending' },
      {
        $set: {
          status: 'rejected',
          reviewedBy: request.user._id,
          reviewedAt: new Date(),
          updatedAt: new Date(),
        },
      },
    )
    if (!result.modifiedCount) {
      response.status(409).json({ error: 'This request is no longer pending.' })
      return
    }
    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

router.get('/institutes', async (request, response, next) => {
  try {
    const institutes = await getDatabase().collection('institutes')
      .find({})
      .sort({ createdAt: -1 })
      .toArray()
    response.json({ institutes: institutes.map(serializeInstitute) })
  } catch (error) {
    next(error)
  }
})

router.patch('/institutes/:id/access', async (request, response, next) => {
  try {
    if (!ObjectId.isValid(request.params.id) || typeof request.body?.isActive !== 'boolean') {
      response.status(400).json({ error: 'Provide a valid institute id and access status.' })
      return
    }
    const result = await getDatabase().collection('institutes').findOneAndUpdate(
      { _id: new ObjectId(request.params.id) },
      { $set: { isActive: request.body.isActive, updatedAt: new Date() } },
      { returnDocument: 'after' },
    )
    if (!result) {
      response.status(404).json({ error: 'Institute not found.' })
      return
    }
    response.json({ institute: serializeInstitute(result) })
  } catch (error) {
    next(error)
  }
})

router.get('/users', async (request, response, next) => {
  try {
    const users = await getDatabase().collection('users')
      .find({ role: { $in: staffRoles } }, { projection: { passwordHash: 0 } })
      .sort({ createdAt: -1 })
      .toArray()
    response.json({ users: users.map(serializeUser) })
  } catch (error) {
    next(error)
  }
})

router.post('/password-resets', async (request, response, next) => {
  try {
    const email = typeof request.body?.email === 'string'
      ? normalizeEmail(request.body.email)
      : ''
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      response.status(400).json({ error: 'Enter a valid account email address.' })
      return
    }

    const users = getDatabase().collection('users')
    const targetUser = await users.findOne({ email })
    if (!targetUser) {
      response.status(404).json({ error: 'No account exists for this email address.' })
      return
    }
    const password = await resetUserPassword(users, targetUser)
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
      message: request.user._id.equals(targetUser._id)
        ? 'Your password was reset without approval. Sign out and sign back in with this temporary password.'
        : 'Password reset without approval. Share this temporary password securely; it is shown only once.',
    })
  } catch (error) {
    next(error)
  }
})

router.patch('/users/:id/access', async (request, response, next) => {
  try {
    if (!ObjectId.isValid(request.params.id) || typeof request.body?.isActive !== 'boolean') {
      response.status(400).json({ error: 'Provide a valid account id and access status.' })
      return
    }

    const userId = new ObjectId(request.params.id)
    if (request.user._id.equals(userId) && !request.body.isActive) {
      response.status(400).json({ error: 'You cannot disable your own account.' })
      return
    }

    const result = await getDatabase().collection('users').findOneAndUpdate(
      { _id: userId, role: { $in: staffRoles } },
      { $set: { isActive: request.body.isActive, updatedAt: new Date() } },
      { returnDocument: 'after', projection: { passwordHash: 0 } },
    )
    if (!result) {
      response.status(404).json({ error: 'Platform account not found.' })
      return
    }
    response.json({ user: serializeUser(result) })
  } catch (error) {
    next(error)
  }
})

router.post('/users', async (request, response, next) => {
  try {
    const name = typeof request.body?.name === 'string' ? request.body.name.trim().slice(0, 120) : ''
    const email = typeof request.body?.email === 'string'
      ? normalizeEmail(request.body.email)
      : ''
    const role = request.body?.role
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !staffRoles.includes(role)) {
      response.status(400).json({ error: 'Enter a name, valid email, and supported staff role.' })
      return
    }

    const users = getDatabase().collection('users')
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
      instituteId: null,
      isActive: true,
      createdAt: new Date(),
      createdBy: request.user._id,
    }
    const result = await users.insertOne(user)
    response.status(201).json({
      user: serializeUser({ ...user, _id: result.insertedId }),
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

export default router
