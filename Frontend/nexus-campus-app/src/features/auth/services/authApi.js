export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers)
  if (options.body !== undefined) headers.set('Content-Type', 'application/json')

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: 'same-origin',
  })
  const result = response.status === 204 ? null : await response.json()

  if (!response.ok) {
    throw new Error(result?.error || 'The request could not be completed.')
  }

  return result
}
