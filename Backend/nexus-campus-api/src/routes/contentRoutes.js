import { Router } from 'express'
import { getDatabase } from '../db/mongo.js'
import { requireRoles, requireUser } from '../middleware/requireUser.js'
import { validateSiteConfig } from '../../../../Frontend/nexus-campus-app/src/config/siteConfigValidation.js'

const router = Router()

router.get('/site-content', async (request, response, next) => {
  try {
    const content = await getDatabase().collection('siteContent').findOne({ _id: 'public' })
    response.json({ content: content?.value ?? null })
  } catch (error) {
    next(error)
  }
})

router.put('/site-content', requireUser, requireRoles('super_admin', 'admin'), async (request, response, next) => {
  try {
    const errors = validateSiteConfig(request.body)
    if (errors.length > 0) {
      response.status(400).json({
        error: 'Site content failed validation.',
        details: errors,
      })
      return
    }
    await getDatabase().collection('siteContent').updateOne(
      { _id: 'public' },
      {
        $set: {
          value: request.body,
          updatedAt: new Date(),
          updatedBy: request.user._id,
        },
      },
      { upsert: true },
    )
    response.json({ content: request.body })
  } catch (error) {
    next(error)
  }
})

export default router
