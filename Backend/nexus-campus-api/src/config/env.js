export function readConfig() {
  const port = Number(process.env.PORT || 4000)
  const mongoUri = process.env.MONGODB_URI
  const sessionSecret = process.env.SESSION_SECRET
  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase()
  const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port.')
  }
  if (!mongoUri) throw new Error('MONGODB_URI is required.')
  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 characters.')
  }
  if (!superAdminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(superAdminEmail)) {
    throw new Error('SUPER_ADMIN_EMAIL must be a valid email address.')
  }
  if (!superAdminPassword || superAdminPassword.length < 12) {
    throw new Error('SUPER_ADMIN_PASSWORD must contain at least 12 characters.')
  }

  return {
    port,
    mongoUri,
    sessionSecret,
    superAdminEmail,
    superAdminPassword,
    secureCookies: process.env.NODE_ENV === 'production',
  }
}
