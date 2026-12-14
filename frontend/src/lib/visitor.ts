const VISITOR_KEY = 'portfolio_visitor_id'
const OWNER_KEY = 'portfolio_owner'
const SESSION_VISITOR_KEY = 'portfolio_session_visitor_id'

function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function getVisitorId(): string {
  let id = localStorage.getItem(VISITOR_KEY)
  if (!id) {
    id = generateId()
    localStorage.setItem(VISITOR_KEY, id)
  }
  return id
}

export function getSessionVisitorId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_VISITOR_KEY)
    if (!id) {
      id = generateId()
      sessionStorage.setItem(SESSION_VISITOR_KEY, id)
    }
    return id
  } catch {
    return getVisitorId()
  }
}

export function markOwnerBrowser(): void {
  localStorage.setItem(OWNER_KEY, '1')
}

export function isOwnerBrowser(): boolean {
  return localStorage.getItem(OWNER_KEY) === '1'
}

export function shouldTrack(isAuthed: boolean): boolean {
  return !isAuthed && !isOwnerBrowser()
}
