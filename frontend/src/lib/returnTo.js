// Remembers the page a signed-out user tried to open (e.g. a shared join link) so that, after
// they sign in or register, they land there instead of on their dashboard.
// Stored in sessionStorage so it survives the full-page Google OAuth redirect.

const KEY = 'spandan:returnTo'

// Only paths the signed-in role may open are honoured; anything else falls back to the dashboard.
const homeFor = (role) => (role === 'teacher' ? '/teacher' : '/student')
const allowedFor = (path, role) => {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return false
  return role === 'teacher' ? path.startsWith('/teacher') : path.startsWith('/student')
}

export function saveReturnTo(path) {
  try { sessionStorage.setItem(KEY, path) } catch { /* storage blocked: user just lands on the dashboard */ }
}

export function peekReturnTo() {
  try { return sessionStorage.getItem(KEY) } catch { return null }
}

export function clearReturnTo() {
  try { sessionStorage.removeItem(KEY) } catch { /* ignore */ }
}

// Where to send a user with this role after sign-in. Does not clear the saved path: sign-in can
// navigate from more than one place (the submit handler and the auth effect), and all of them must
// agree. ProtectedRoute clears it once a signed-in user actually reaches a page.
export function takeReturnTo(role) {
  const saved = peekReturnTo()
  return allowedFor(saved, role) ? saved : homeFor(role)
}

// The room code inside a saved join link, if there is one (for the "Sign in to join ROOM" banner).
export function pendingJoinCode() {
  const saved = peekReturnTo()
  if (!saved) return null
  const m = saved.match(/^\/student\/(?:session\/([A-Z0-9]{6})|join-room\?(?:.*&)?code=([A-Za-z0-9]{6}))/)
  return m ? (m[1] || m[2]).toUpperCase() : null
}

// The shareable link a teacher copies for a room. '/spandan' matches the router basename in App.jsx.
export const ROUTER_BASENAME = '/spandan'
export function joinLinkFor(code) {
  return `${window.location.origin}${ROUTER_BASENAME}/student/join-room?code=${code}`
}
