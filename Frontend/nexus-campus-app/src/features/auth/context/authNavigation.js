export function homePathForUser(user) {
  if (user.role === 'super_admin') return '/admin'
  if (user.role === 'admin') return '/admin'
  if (user.role === 'helpdesk') return '/helpdesk'
  // Campus roles share the institute portal route; the account role selects the page there.
  if (user.institute?.slug) return `/institutes/${encodeURIComponent(user.institute.slug)}/portal`
  return '/'
}
