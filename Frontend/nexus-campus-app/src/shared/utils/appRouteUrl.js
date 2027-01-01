export function appRouteUrl(path) {
  // Include Vite's base path so shared links work when the app is deployed in a subdirectory.
  const basePath = import.meta.env.BASE_URL === '/'
    ? ''
    : import.meta.env.BASE_URL.replace(/\/$/, '')
  const routePath = path.startsWith('/') ? path : `/${path}`

  return `${window.location.origin}${basePath}${routePath}`
}
