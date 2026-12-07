const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.detail || `Request failed (${response.status})`)
  }
  return response.json()
}
export const api = {
  health: () => request('/api/health'),
  stats: () => request('/api/stats'),
  history: () => request('/api/history'),
  url: (url) => request('/api/scan/url', { method: 'POST', body: JSON.stringify({ url }) }),
  email: (data) => request('/api/scan/email', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/api/scan/login', { method: 'POST', body: JSON.stringify(data) })
}
