/**
 * API client for founder-agents-api (Render).
 * Mirrors the shape of api.js but points at the founder-agents backend.
 *
 * Auth: every request carries the signed-in person's Firebase ID token.
 * founder-agents-api verifies it and asks yati-api whether the plan includes
 * the agents. There is no separate login for this service.
 */

const FOUNDERS_API_BASE =
  import.meta.env.VITE_FOUNDERS_API_BASE ||
  'https://founder-agents-api.onrender.com'

async function parseJson(res) {
  try {
    return await res.json()
  } catch {
    return {}
  }
}

export const AUTH_EXPIRED_EVENT = 'founders:auth-expired'

function signalAuthExpired() {
  window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT))
}

/** True when there is no token, or its exp claim has passed. Unreadable tokens count as valid. */
function isTokenExpired(token) {
  if (!token) return true
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()
  } catch {
    return false
  }
}

async function apiFetch(path, options = {}) {
  // Firebase ID token only. Someone still on an old password session has no
  // Firebase token, so ask them to sign in again (Google or email link)
  // instead of sending a request that would be rejected.
  const { getFreshToken } = await import('./api')
  const token = localStorage.getItem('yati_auth_provider') === 'firebase' ? await getFreshToken() : null
  if (!token) {
    if (localStorage.getItem('yati_token')) signalAuthExpired() // an old-style session exists
    throw new Error('Please sign in again to use this section.')
  }
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }
  let res
  try {
    res = await fetch(`${FOUNDERS_API_BASE}${path}`, { ...options, headers })
  } catch (err) {
    // The API's 401 responses carry no CORS headers, so the browser hides them
    // and fetch throws instead. An expired token is the usual cause.
    // Only when there WAS a token and it ran out. A visitor who was never
    // signed in must not get a "session expired" pop-up.
    if (token && isTokenExpired(token)) {
      signalAuthExpired()
      const expired = new Error('Your session expired. Please sign in again.')
      expired.status = 401
      throw expired
    }
    throw err
  }
  const data = await parseJson(res)
  if (res.status === 401 && token) signalAuthExpired()
  if (!res.ok) {
    const failure = new Error(data.detail || data.error || 'Request failed')
    failure.status = res.status
    throw failure
  }
  return data
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Contacts
// ---------------------------------------------------------------------------

export async function listContacts(params = {}) {
  const qs = new URLSearchParams(params).toString()
  return apiFetch(`/api/v1/contacts${qs ? `?${qs}` : ''}`)
}

/** The caller's Gmail and Google Calendar connections: { connections: [{ app, available, connected, status, account }] }. */
export async function listConnections() {
  return apiFetch('/api/v1/connections')
}

/** Starts connecting `app` ('gmail' | 'calendar'). Returns { redirect_url } for Google's sign-in. */
export async function connectApp(app) {
  return apiFetch(`/api/v1/connections/${app}/connect`, { method: 'POST' })
}

export async function disconnectApp(app) {
  return apiFetch(`/api/v1/connections/${app}`, { method: 'DELETE' })
}

// ---------------------------------------------------------------------------
// Replies (to emails sent from Gmail) and the inbox assistant
// ---------------------------------------------------------------------------

/** Fired after replies are checked or read, so the sidebar badge can refresh. */
export const REPLIES_CHANGED_EVENT = 'yati:replies-changed'

function repliesChanged() {
  window.dispatchEvent(new Event(REPLIES_CHANGED_EVENT))
}

/** Looks in Gmail for new replies. `auto` (opening a page) checks at most every 5 minutes. */
export async function checkReplies(auto = false) {
  const res = await apiFetch('/api/v1/replies/check', { method: 'POST', body: JSON.stringify({ auto }) })
  if (res.checked) repliesChanged()
  return res
}

export async function countUnreadReplies() {
  return apiFetch('/api/v1/replies/count')
}

/** Emails sent in the last 30 days, with replies and opens. */
export async function listSentEmails() {
  return apiFetch('/api/v1/replies/sent')
}

/** Everything sent to a contact and their replies; marks the replies read. */
export async function getConversation(contactId) {
  const res = await apiFetch(`/api/v1/replies/conversation/${contactId}`)
  repliesChanged()
  return res
}

/** Consent to third-party AI processing: { required, ask, version, accepted_version, accepted_at, text }. */
export async function getConsent() {
  return apiFetch('/api/v1/consent')
}

export async function setConsent(accepted) {
  return apiFetch('/api/v1/consent', { method: 'PUT', body: JSON.stringify({ accepted }) })
}

export const CONSENT_CHANGED_EVENT = 'yati:consent-changed'

export async function getInboxAssistant() {
  return apiFetch('/api/v1/inbox/assistant')
}

export async function setInboxAssistant(enabled) {
  return apiFetch('/api/v1/inbox/assistant', { method: 'PUT', body: JSON.stringify({ enabled }) })
}

/** The last 24 hours of the inbox, sorted and summarised. 403 when the assistant is off. */
export async function getInboxToday(refresh = false) {
  return apiFetch(`/api/v1/inbox/today${refresh ? '?refresh=true' : ''}`)
}

/** The AI drafts a reply to a Gmail thread; it waits in Drafts. Returns { draft_id, to, subject, body }. */
export async function draftInboxReply(threadId, instruction = '') {
  return apiFetch(`/api/v1/inbox/threads/${encodeURIComponent(threadId)}/draft-reply`, {
    method: 'POST',
    body: JSON.stringify({ instruction }),
  })
}

/** Adds a contact by email (or returns the caller's existing one). Returns { id, name, email, created }. */
export async function addContact(email, name) {
  return apiFetch('/api/v1/contacts', {
    method: 'POST',
    body: JSON.stringify({ email, ...(name ? { name } : {}) }),
  })
}

export async function getContact(contactId) {
  return apiFetch(`/api/v1/contacts/${contactId}`)
}

export async function generateDraft(contactId) {
  return apiFetch(`/api/v1/contacts/${contactId}/draft-outreach`, { method: 'POST' })
}

// ---------------------------------------------------------------------------
// Approvals (Drafts)
// ---------------------------------------------------------------------------

export async function listApprovals() {
  return apiFetch('/api/v1/approvals')
}

export async function getApproval(draftId) {
  return apiFetch(`/api/v1/approvals/${draftId}`)
}

/** Saves an edit as a new revision. `version` must match the draft's current version. */
export async function editApproval(draftId, { newBody, newSubject, version }) {
  return apiFetch(`/api/v1/approvals/${draftId}/edit`, {
    method: 'POST',
    body: JSON.stringify({ new_body: newBody, new_subject: newSubject, version }),
  })
}

/** Asks the AI for a rewrite. Returns { suggested_body } and saves nothing. */
export async function rewriteApproval(draftId, instruction = '') {
  return apiFetch(`/api/v1/approvals/${draftId}/rewrite`, {
    method: 'POST',
    body: JSON.stringify({ instruction }),
  })
}

export async function createDraft({ contactId, subject, body }) {
  return apiFetch('/api/v1/approvals/create', {
    method: 'POST',
    body: JSON.stringify({ contact_id: contactId, subject, body }),
  })
}

/** AI-written subject + body for a contact. Returns { subject, body } and saves nothing. */
export async function generateForContact(contactId, instruction = '') {
  return apiFetch('/api/v1/approvals/generate-for-contact', {
    method: 'POST',
    body: JSON.stringify({ contact_id: contactId, instruction }),
  })
}

export async function unlockContactEmail(contactId) {
  return apiFetch(`/api/v1/contacts/${contactId}/unlock-email`, { method: 'POST' })
}

export async function approveApproval(approvalId) {
  return apiFetch(`/api/v1/approvals/${approvalId}/approve`, { method: 'POST' })
}

/** The API requires `notes` on reject. */
export async function rejectApproval(approvalId, notes = 'Rejected from dashboard') {
  return apiFetch(`/api/v1/approvals/${approvalId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ notes }),
  })
}

// ---------------------------------------------------------------------------
// Deals
// ---------------------------------------------------------------------------

export async function listDeals() {
  return apiFetch('/api/v1/deals')
}

// ---------------------------------------------------------------------------
// The user's own Slack (yAtI posts there: digest and deal alerts)
// ---------------------------------------------------------------------------

export async function listSlackChannels() {
  return apiFetch('/api/v1/slack/channels')
}

/** Where yAtI posts: { destination: 'dm' | <channel id>, name } */
export async function getSlackDestination() {
  return apiFetch('/api/v1/slack/destination')
}

export async function setSlackDestination(destination) {
  return apiFetch('/api/v1/slack/destination', { method: 'PUT', body: JSON.stringify({ destination }) })
}

export async function sendSlackTest() {
  return apiFetch('/api/v1/slack/test', { method: 'POST' })
}

/** Sends today's digest now. Returns { status: 'posted' | 'skipped', drafts, replies }. */
export async function sendSlackDigest() {
  return apiFetch('/api/v1/slack/post-outreach-digest', { method: 'POST' })
}

/** Copies the caller's HubSpot contacts and deals. `auto` (opening a page) syncs at most every 10 minutes. */
export async function syncHubspot(auto = false) {
  return apiFetch('/api/v1/hubspot/sync', { method: 'POST', body: JSON.stringify({ auto }) })
}

/** Runs Deal Coach on one deal: health, next step, and a follow-up draft. Returns { health, draft_id, ... }. */
export async function coachDeal(dealId) {
  return apiFetch(`/api/v1/deals/${encodeURIComponent(dealId)}/draft-follow-up`, { method: 'POST' })
}

// ---------------------------------------------------------------------------
// Sessions (Chat)
// ---------------------------------------------------------------------------

export async function listSessions() {
  return apiFetch('/api/v1/chat/sessions')
}

export async function getChatSession(sessionId) {
  return apiFetch(`/api/v1/chat/sessions/${sessionId}`)
}

export async function saveSession(sessionId, messages, pendingHitl = null) {
  return apiFetch('/api/v1/chat/sessions/save', {
    method: 'POST',
    body: JSON.stringify({
      session_id: sessionId || undefined,
      messages,
      pending_hitl: pendingHitl,
    }),
  })
}

export async function deleteSession(sessionId) {
  return apiFetch(`/api/v1/chat/sessions/${sessionId}`, { method: 'DELETE' })
}

// ---------------------------------------------------------------------------
// Spark runs: questions the server answers on its own (founder-agents
// core/chat_runs.py). They keep going when the tab closes or reloads; the
// server saves the question and the answer in the chat.
// ---------------------------------------------------------------------------

/** Saves the question in the chat (creating it if new) and starts Spark on it. */
export async function startRun(message, sessionId, clientKey) {
  return apiFetch('/api/v1/orchestrator/runs', {
    method: 'POST',
    body: JSON.stringify({ message, session_id: sessionId, client_key: clientKey }),
  })
}

/** A run's state: status, steps, the answer so far (partial) or the answer (result). */
export async function getRun(runId) {
  return apiFetch(`/api/v1/orchestrator/runs/${runId}`)
}

/** The chat's latest run, if any, to pick up a question still being answered. */
export async function latestRun(sessionId) {
  return (await apiFetch(`/api/v1/orchestrator/runs?session_id=${encodeURIComponent(sessionId)}`)).run
}

/** The answer was shown, so the server doesn't send "Spark has answered" to the phone. */
export async function runSeen(runId) {
  return apiFetch(`/api/v1/orchestrator/runs/${runId}/seen`, { method: 'POST' })
}

/**
 * Follows a run: calls onEvent for each event (step, partial, done, error) until the
 * answer. Throws if the connection drops; the run carries on (see getRun).
 */
export async function watchRun(runId, onEvent, signal) {
  const { getFreshToken } = await import('./api')
  const token = await getFreshToken()
  const res = await fetch(`${FOUNDERS_API_BASE}/api/v1/orchestrator/runs/${runId}/events`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    signal,
  })
  if (!res.ok) throw new Error(`Couldn't follow Spark's answer (${res.status})`)
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) throw new Error('The connection to Spark closed')
    buffer += decoder.decode(value, { stream: true })
    const parts = buffer.split('\n\n')
    buffer = parts.pop()
    for (const part of parts) {
      for (const line of part.split('\n')) {
        if (!line.startsWith('data: ')) continue
        let ev
        try { ev = JSON.parse(line.slice(6)) } catch { continue }
        onEvent(ev)
        if (ev.type === 'done' || ev.type === 'error') return ev
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Orchestrator (Chat send)
// ---------------------------------------------------------------------------

export async function sendMessage(message) {
  return apiFetch('/api/v1/orchestrator/run', {
    method: 'POST',
    body: JSON.stringify({ message }),
  })
}

// ---------------------------------------------------------------------------
// Prospecting approve
// ---------------------------------------------------------------------------

export async function approveProspecting(runId, approvedContactIds) {
  return apiFetch('/api/v1/prospecting/approve', {
    method: 'POST',
    body: JSON.stringify({ run_id: runId, approved_contact_ids: approvedContactIds }),
  })
}

// ---------------------------------------------------------------------------
// Settings — ICP
// ---------------------------------------------------------------------------

export async function getIcpSettings() {
  return apiFetch('/api/v1/settings/icp')
}

export async function updateIcpSettings(payload) {
  return apiFetch('/api/v1/settings/icp', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

// ---------------------------------------------------------------------------
// Settings — Product / Seller context
// ---------------------------------------------------------------------------

export async function getProductSettings() {
  return apiFetch('/api/v1/settings/product')
}

export async function updateProductSettings(payload) {
  return apiFetch('/api/v1/settings/product', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

/** Scrape a URL and return AI-suggested description + ICP fields. */
export async function scrapeProductUrl(url) {
  return apiFetch('/api/v1/settings/product/scrape', {
    method: 'POST',
    body: JSON.stringify({ url }),
  })
}

// ---------------------------------------------------------------------------
// Meetings (recorder pen) — open to every signed-in user, no Founder OS needed
// ---------------------------------------------------------------------------

export async function listMeetings() {
  return apiFetch('/api/v1/meetings')
}

/** Thread minutes used this billing month, counted by the server like the plan limit: { minutes_used, limit, resets_at }. */
export async function getMeetingUsage() {
  return apiFetch('/api/v1/meetings/usage')
}

/** Summary, transcript and a 1-hour audio_url (null once the audio is deleted). */
export async function getMeeting(meetingId) {
  return apiFetch(`/api/v1/meetings/${meetingId}`)
}

/** Meetings that contain `query` (2 to 100 characters), each with `match`: {field, text, start?, speaker?}. */
export async function searchMeetings(query) {
  return apiFetch(`/api/v1/meetings?q=${encodeURIComponent(query)}`)
}

/** Names speakers in one meeting ({label: name}; empty = default). Returns {speaker_names}. */
export async function nameSpeakers(meetingId, names) {
  return apiFetch(`/api/v1/meetings/${meetingId}/speakers`, {
    method: 'PUT',
    body: JSON.stringify({ names }),
  })
}

export async function retryMeeting(meetingId) {
  return apiFetch(`/api/v1/meetings/${meetingId}/retry`, { method: 'POST' })
}

export async function deleteMeeting(meetingId) {
  return apiFetch(`/api/v1/meetings/${meetingId}`, { method: 'DELETE' })
}

// ---------------------------------------------------------------------------
// Settings — SMTP
// ---------------------------------------------------------------------------

export async function getSmtpSettings() {
  return apiFetch('/api/v1/settings/smtp')
}

export async function updateSmtpSettings(payload) {
  return apiFetch('/api/v1/settings/smtp', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function testSmtp(payload) {
  return apiFetch('/api/v1/settings/smtp/test', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
