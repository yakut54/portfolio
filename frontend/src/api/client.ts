import type { Category, Work, WorkUpdate } from '../types/work'
import type { ServiceCard } from '../types/service'

const TOKEN_KEY = 'portfolio_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(path, { ...options, headers })

  if (!res.ok) {
    let msg = `Ошибка ${res.status}`
    try {
      const data = await res.json()
      if (data && typeof data.detail === 'string') msg = data.detail
    } catch {
      /* ignore */
    }
    throw new Error(msg)
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

export function listWorks(): Promise<Work[]> {
  return request<Work[]>('/api/works')
}

export function createWork(data: FormData): Promise<Work> {
  return request<Work>('/api/works', { method: 'POST', body: data })
}

export function moveWork(id: number, direction: 'up' | 'down'): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/api/works/${id}/move?direction=${direction}`, { method: 'POST' })
}

export function updateWork(id: number, patch: WorkUpdate): Promise<Work> {
  return request<Work>(`/api/works/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
}

export function trackVisit(visitorId: string): Promise<void> {
  return request<void>('/api/analytics/visit', { method: 'POST', body: JSON.stringify({ visitor_id: visitorId }) })
}

export interface ViewResult {
  work_id: number
  views: number
}

export function trackView(visitorId: string, workId: number): Promise<ViewResult> {
  return request<ViewResult>('/api/analytics/view', { method: 'POST', body: JSON.stringify({ visitor_id: visitorId, work_id: workId }) })
}

export interface AnalyticsSummary {
  total_visits: number
}

export function getAnalytics(): Promise<AnalyticsSummary> {
  return request<AnalyticsSummary>('/api/analytics')
}

export function deleteWork(id: number): Promise<void> {
  return request<void>(`/api/works/${id}`, { method: 'DELETE' })
}

export async function login(password: string): Promise<void> {
  const data = await request<{ access_token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  })
  setToken(data.access_token)
}

export function getServices(): Promise<ServiceCard[]> {
  return request<ServiceCard[]>('/api/services')
}

export function updateService(category: string, data: FormData): Promise<ServiceCard> {
  return request<ServiceCard>(`/api/services/${category}`, { method: 'PUT', body: data })
}

export async function checkAuth(): Promise<boolean> {
  if (!getToken()) return false
  try {
    await request('/api/auth/me')
    return true
  } catch {
    setToken(null)
    return false
  }
}

export function logout() {
  setToken(null)
}
