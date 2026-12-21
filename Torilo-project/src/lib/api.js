const TOKEN_STORAGE_KEY = 'torilo_auth_tokens'
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

/**
 * Resolves relative `/api/...` paths against `VITE_API_URL` in production builds.
 */
export function resolveApiUrl(path) {
  if (!API_BASE_URL || /^https?:\/\//i.test(path)) {
    return path
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}`
}

export function getStoredTokens() {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setStoredTokens(tokens) {
  if (!tokens) {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    return
  }
  localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens))
}

export function extractErrorMessage(payload, fallback = 'Request failed') {
  if (!payload || typeof payload !== 'object') {
    return fallback
  }
  if (typeof payload.detail === 'string') {
    return payload.detail
  }
  if (typeof payload.message === 'string') {
    return payload.message
  }
  if (Array.isArray(payload.non_field_errors) && payload.non_field_errors.length > 0) {
    return payload.non_field_errors[0]
  }
  for (const [field, value] of Object.entries(payload)) {
    if (Array.isArray(value) && value.length > 0) {
      return `${field}: ${value[0]}`
    }
    if (typeof value === 'string') {
      return value
    }
  }
  return fallback
}

async function refreshAccessToken() {
  const tokens = getStoredTokens()
  if (!tokens?.refresh) {
    return null
  }

  const response = await fetch(resolveApiUrl('/api/auth/refresh/'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh: tokens.refresh }),
  })

  if (!response.ok) {
    setStoredTokens(null)
    return null
  }

  const data = await response.json()
  const updated = { ...tokens, access: data.access }
  setStoredTokens(updated)
  return data.access
}

/**
 * Fetches JSON from the Django API, attaching JWT Bearer auth and retrying once after refresh.
 */
export async function apiFetch(path, options = {}) {
  const { auth = false, headers: customHeaders = {}, ...rest } = options
  const tokens = getStoredTokens()

  const isFormData = rest.body instanceof FormData

  const buildHeaders = (accessToken) => ({
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...customHeaders,
    ...(auth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  })

  const requestUrl = resolveApiUrl(path)

  let response = await fetch(requestUrl, {
    ...rest,
    headers: buildHeaders(tokens?.access),
  })

  if (response.status === 401 && auth && tokens?.refresh) {
    const freshAccess = await refreshAccessToken()
    if (freshAccess) {
      response = await fetch(requestUrl, {
        ...rest,
        headers: buildHeaders(freshAccess),
      })
    }
  }

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(extractErrorMessage(payload, `Error ${response.status}`))
    error.status = response.status
    error.payload = payload
    throw error
  }

  return payload
}
