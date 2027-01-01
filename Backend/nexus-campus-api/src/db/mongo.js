import { MongoClient } from 'mongodb'

let client
let database

export async function connectToMongo(uri) {
  client = new MongoClient(uri)
  await client.connect()

  const databaseName = new URL(uri).pathname.replace(/^\//, '') || 'nexus_campus_dev'
  database = client.db(databaseName)

  await Promise.all([
    database.collection('users').createIndex({ email: 1 }, { unique: true }),
    database.collection('institutes').createIndex({ slug: 1 }, { unique: true }),
    database.collection('institutes').createIndex(
      { applicationId: 1 },
      { unique: true, sparse: true },
    ),
    database.collection('instituteApplications').createIndex({ email: 1 }, { unique: true }),
    database.collection('passwordResetRequests').createIndex(
      { targetUserId: 1 },
      {
        unique: true,
        partialFilterExpression: { isOpen: true },
        name: 'one_open_password_reset_per_user',
      },
    ),
  ])

  return database
}

export function getDatabase() {
  if (!database) throw new Error('MongoDB has not been connected.')
  return database
}

export async function closeMongo() {
  if (client) await client.close()
}
