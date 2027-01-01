import 'dotenv/config'
import { createApp } from './app.js'
import { readConfig } from './config/env.js'
import { closeMongo, connectToMongo, getDatabase } from './db/mongo.js'
import { hashPassword, normalizeEmail } from './security/passwords.js'

async function seedSuperAdmin(config) {
  const users = getDatabase().collection('users')
  const email = normalizeEmail(config.superAdminEmail)
  const existing = await users.findOne({ email })

  if (existing) {
    if (existing.role !== 'super_admin') {
      throw new Error('The configured super-admin email belongs to a different account role.')
    }
    return
  }

  await users.insertOne({
    name: 'Super Admin',
    email,
    passwordHash: await hashPassword(config.superAdminPassword),
    role: 'super_admin',
    instituteId: null,
    isActive: true,
    createdAt: new Date(),
    createdBy: null,
  })
}

const config = readConfig()
await connectToMongo(config.mongoUri)
await seedSuperAdmin(config)

const server = createApp(config).listen(config.port, '127.0.0.1', () => {
  console.log(`Nexus Campus API listening on http://127.0.0.1:${config.port}`)
})

async function shutdown() {
  server.close(async () => {
    await closeMongo()
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
