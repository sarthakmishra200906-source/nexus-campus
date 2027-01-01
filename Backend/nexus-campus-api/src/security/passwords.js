import { randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'

export function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

export function generateTemporaryPassword() {
  return randomBytes(18).toString('base64url')
}

export function hashPassword(password) {
  return bcrypt.hash(password, 12)
}

export function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash)
}

export function publicUser(user, institute = null) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    institute: institute
      ? { id: institute._id.toString(), name: institute.name, slug: institute.slug }
      : null,
  }
}
