import jwt from 'jsonwebtoken'

export const SESSION_COOKIE = 'nexus_session'
export const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000

export function issueSession(response, user, config) {
  const token = jwt.sign(
    { sub: user._id.toString(), pv: user.passwordVersion ?? 0 },
    config.sessionSecret,
    { expiresIn: '8h', issuer: 'nexus-campus-api', audience: 'nexus-campus-web' },
  )

  response.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: config.secureCookies,
    sameSite: 'strict',
    maxAge: SESSION_MAX_AGE_MS,
    path: '/',
  })
}

export function clearSession(response, config) {
  response.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: config.secureCookies,
    sameSite: 'strict',
    path: '/',
  })
}

export function verifySession(token, config) {
  return jwt.verify(token, config.sessionSecret, {
    issuer: 'nexus-campus-api',
    audience: 'nexus-campus-web',
  })
}
