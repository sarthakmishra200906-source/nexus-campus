import { ObjectId } from 'mongodb'
import { Router } from 'express'
import { getDatabase } from '../db/mongo.js'
import { requireUser } from '../middleware/requireUser.js'
import { normalizeEmail } from '../security/passwords.js'
import { canApprovePasswordReset, passwordResetApproverForRole } from '../security/passwordResetPolicy.js'
import { resetUserPassword } from '../security/resetUserPassword.js'

const router = Router()
const genericRequestMessage = 'If the account is eligible, its authorized approver will review the reset request.'
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function serializeRequest(resetRequest) {
  return {
    id: resetRequest._id.toString(),
    name: resetRequest.targetName,
    email: resetRequest.targetEmail,
    role: resetRequest.targetRole,
    instituteName: resetRequest.instituteName || null,
    requestedAt: resetRequest.createdAt,
  }
}

function scopedPendingRequestQuery(actor, id) {
  const query = {
    _id: new ObjectId(id),
    status: 'pending',
    approverRole: actor.role,
  }
  if (actor.role === 'institute_admin') query.instituteId = actor.instituteId
  return query
}

router.post('/request', async (request, response, next) => {
  try {
    const email = typeof request.body?.email === 'string'
      ? normalizeEmail(request.body.email)
      : ''
    if (email.length > 254 || !emailPattern.test(email)) {
      response.status(400).json({ error: 'Enter a valid account email address.' })
      return
    }

    const database = getDatabase()
    const user = await database.collection('users').findOne({ email, isActive: true })
    const approverRole = user ? passwordResetApproverForRole(user.role) : null
    if (user && approverRole) {
      let instituteName = null
      if (user.instituteId) {
        const institute = await database.collection('institutes').findOne({ _id: user.instituteId })
        instituteName = institute?.name ?? null
      }

      try {
        await database.collection('passwordResetRequests').insertOne({
          targetUserId: user._id,
          targetName: user.name,
          targetEmail: user.email,
          targetRole: user.role,
          instituteId: user.instituteId ?? null,
          instituteName,
          approverRole,
          status: 'pending',
          isOpen: true,
          createdAt: new Date(),
        })
      } catch (error) {
        if (error.code !== 11000) throw error
      }
    }

    response.status(202).json({ message: genericRequestMessage })
  } catch (error) {
    next(error)
  }
})

router.get('/pending', requireUser, async (request, response, next) => {
  try {
    if (!['super_admin', 'admin', 'helpdesk', 'institute_admin'].includes(request.user.role)) {
      response.status(403).json({ error: 'You do not have permission to review password reset requests.' })
      return
    }

    const query = {
      status: 'pending',
      approverRole: request.user.role,
    }
    if (request.user.role === 'institute_admin') query.instituteId = request.institute._id

    const requests = await getDatabase().collection('passwordResetRequests')
      .find(query)
      .sort({ createdAt: 1 })
      .toArray()
    response.json({ requests: requests.map(serializeRequest) })
  } catch (error) {
    next(error)
  }
})

router.post('/:id/approve', requireUser, async (request, response, next) => {
  try {
    if (!ObjectId.isValid(request.params.id)) {
      response.status(400).json({ error: 'Invalid password reset request id.' })
      return
    }

    const requests = getDatabase().collection('passwordResetRequests')
    const requestQuery = scopedPendingRequestQuery(request.user, request.params.id)
    const resetRequest = await requests.findOne(requestQuery)
    if (!resetRequest || !canApprovePasswordReset(request.user, resetRequest)) {
      response.status(404).json({ error: 'Pending password reset request not found.' })
      return
    }

    const users = getDatabase().collection('users')
    const targetUser = await users.findOne({
      _id: resetRequest.targetUserId,
      isActive: true,
      role: resetRequest.targetRole,
      instituteId: resetRequest.instituteId,
    })
    if (!targetUser) {
      await requests.updateOne(requestQuery, {
        $set: { status: 'cancelled', isOpen: false, reviewedAt: new Date() },
      })
      response.status(409).json({ error: 'The account is no longer eligible for this reset request.' })
      return
    }

    const processingAt = new Date()
    const claimed = await requests.updateOne(requestQuery, {
      $set: {
        status: 'processing',
        processingBy: request.user._id,
        processingAt,
      },
    })
    if (!claimed.modifiedCount) {
      response.status(409).json({ error: 'This reset request has already been handled.' })
      return
    }

    let password
    try {
      password = await resetUserPassword(users, targetUser, {
        role: resetRequest.targetRole,
        instituteId: resetRequest.instituteId,
      })
    } catch (error) {
      await requests.updateOne(
        { _id: resetRequest._id, status: 'processing', processingBy: request.user._id },
        { $set: { status: 'pending' }, $unset: { processingBy: '', processingAt: '' } },
      )
      throw error
    }
    if (!password) {
      await requests.updateOne(
        { _id: resetRequest._id, status: 'processing', processingBy: request.user._id },
        { $set: { status: 'pending' }, $unset: { processingBy: '', processingAt: '' } },
      )
      response.status(409).json({ error: 'The account changed during reset. Please try again.' })
      return
    }

    await requests.updateOne(
      { _id: resetRequest._id, status: 'processing', processingBy: request.user._id },
      {
        $set: {
          status: 'approved',
          isOpen: false,
          reviewedBy: request.user._id,
          reviewedAt: new Date(),
        },
        $unset: { processingBy: '', processingAt: '' },
      },
    )

    response.set('Cache-Control', 'no-store')
    response.json({
      request: serializeRequest(resetRequest),
      credentials: { email: targetUser.email, password },
      message: 'Password reset. Share this temporary password securely; it is shown only once.',
    })
  } catch (error) {
    next(error)
  }
})

router.post('/:id/reject', requireUser, async (request, response, next) => {
  try {
    if (!ObjectId.isValid(request.params.id)) {
      response.status(400).json({ error: 'Invalid password reset request id.' })
      return
    }

    const query = scopedPendingRequestQuery(request.user, request.params.id)
    const result = await getDatabase().collection('passwordResetRequests').updateOne(
      query,
      {
        $set: {
          status: 'rejected',
          isOpen: false,
          reviewedBy: request.user._id,
          reviewedAt: new Date(),
        },
      },
    )
    if (!result.modifiedCount) {
      response.status(404).json({ error: 'Pending password reset request not found.' })
      return
    }
    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

export default router
