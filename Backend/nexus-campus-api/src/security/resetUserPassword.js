import { generateTemporaryPassword, hashPassword } from './passwords.js'

export async function resetUserPassword(users, user, additionalFilter = {}) {
  const password = generateTemporaryPassword()
  const passwordHash = await hashPassword(password)
  const result = await users.updateOne(
    {
      _id: user._id,
      isActive: user.isActive,
      passwordHash: user.passwordHash,
      ...additionalFilter,
    },
    {
      $set: { passwordHash, updatedAt: new Date() },
      $inc: { passwordVersion: 1 },
    },
  )

  if (!result.modifiedCount) return null
  return password
}
