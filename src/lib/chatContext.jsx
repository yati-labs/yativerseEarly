/**
 * ChatContext — all chat state lives here, above the router.
 *
 * Because this provider never unmounts (it wraps the whole app), the SSE
 * stream, messages, and session list survive navigation between dashboard pages.
 * AgentsPage is a pure UI shell that reads from useChatContext().
 *
 * Chat questions are runs the server answers on its own (founder-agents
 * core/chat_runs.py): the server saves the question and the answer in the chat, this
 * page follows the run (steps, the answer as it's written) and marks it seen. Closing or
 * reloading the tab stops only the following; opening the chat again picks the run up.
 * The Run Prospecting panel still uses its own stream (useSSEStream).
 */
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from './auth'
import { getFreshToken } from './api'
import {
  listSessions, getChatSession, saveSession, deleteSession, approveProspecting,
  startRun, getRun, latestRun, runSeen, watchRun,
} from './foundersApi'
import { useSSEStream } from '../hooks/useSSEStream'

const FOUNDERS_API_BASE =
  import.meta.env.VITE_FOUNDERS_API_BASE || 'https://founder-agents-api.onrender.com'

const DEMO_SESSIONS = [
  { id: 'demo-1', title: 'Logistics outreach strategy' },
  { id: 'demo-2', title: 'Find VP Ops leads in logistics' },
]

const DEMO_MESSAGES = {
  'demo-1': [
    { role: 'user',      content: 'What deals need attention this week?' },
    { role: 'assistant', content: "Based on your HubSpot pipeline: LogiSync has been in Negotiation for 14 days without activity — that's the highest risk. Priority Logistics is in Proposal Sent with a close date in 6 weeks, looking healthy." },
    { role: 'user',      content: 'Draft a follow-up for LogiSync' },
    { role: 'assistant', content: 'Queued a follow-up draft for LogiSync — check the Drafts tab in ~60 seconds once it\'s generated.' },
  ],
  'demo-2': [
    { role: 'user',      content: 'Find VP-level ops contacts at logistics firms' },
    { role: 'assistant', content: "Running prospecting for VP Operations contacts at logistics companies. I'll search Apollo for matching profiles and score them against your ICP." },
    { role: 'user',      content: 'How many contacts did we find?' },
    { role: 'assistant', content: 'Found 5 contacts — 2 scored High, 2 Medium, 1 Low. The High-score leads are James Mitchell (CEO/COO, Priority Logistics) and Sarah Chen (VP Operations, FleetTrack Pro).' },
    { role: 'user',      content: 'Generate outreach for the high-score ones' },
    { role: 'assistant', content: 'Outreach drafts queued for James Mitchell and Sarah Chen. Head to the Drafts tab to review and approve before sending.' },
  ],
}

const ChatContext = createContext(null)

export function ChatProvider({ children }) {
  const { demo, authenticated } = useAuth()

  const [sessions, setSessions]               = useState([])
  const [sessionsLoading, setSessionsLoading] = useState(true)
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [messages, setMessages]               = useState([])
  const [sending, setSending]                 = useState(false)
  const [toast, setToast]                     = useState(null)

  const { state: sseState, events: sseEvents, hitlData, error: sseError, startStream, reset: resetSSE } = useSSEStream()

  const msgCacheRef        = useRef({})
  const pendingSessionIdRef = useRef(null)
  const pendingMessagesRef  = useRef(null)

  // The question Spark is answering: { runId, sessionId }, and the request following it
  const [chatSteps, setChatSteps]     = useState([])     // what Spark is doing
  const [chatPartial, setChatPartial] = useState(null)   // the answer so far
  const runRef   = useRef(null)
  const watchRef = useRef(null)

  // Back to this tab: follow the question again, or show its answer
  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === 'visible' && runRef.current) _check(runRef.current.runId, runRef.current.sessionId)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Load sessions ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (demo) {
      msgCacheRef.current = { ...DEMO_MESSAGES }
      setSessions(DEMO_SESSIONS)
      setMessages(DEMO_MESSAGES['demo-1'])
      setActiveSessionId(DEMO_SESSIONS[0].id)
      setSessionsLoading(false)
      return
    }
    // Visitors who aren't signed in have no chat history to load. Without this
    // guard the call failed on every public page and opened the "session
    // expired" dialog for people who never had a session.
    if (!authenticated) {
      setSessionsLoading(false)
      return
    }
    listSessions()
      .then((data) => {
        const list = data.sessions ?? []
        setSessions(list)
        if (list.length > 0) _loadSession(list[0].id)
        else setSessionsLoading(false)
      })
      .catch(() => setSessionsLoading(false))
  }, [demo, authenticated]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── SSE state machine → update messages / save on completion ──────────────
  useEffect(() => {
    if (sseState === 'connecting' || sseState === 'streaming') {
      pendingMessagesRef.current = messages.filter(m => m.role !== '__typing__')
    }
    if (sseState === 'done') {
      const doneEvent = sseEvents.find(ev => ev.type === 'done')
      const result = doneEvent?.result
      const assistantContent = result?.reply
        ?? result?.reasoning
        ?? (result?.skipped ? "I'm here to help with your pipeline. Try asking me to find leads, coach a deal, or draft outreach." : null)
        ?? 'Done.'

      const base = pendingMessagesRef.current ?? messages.filter(m => m.role !== '__typing__')
      const finalMessages = [...base, { role: 'assistant', content: assistantContent }]
      setMessages(finalMessages)
      setSending(false)

      const knownSessionId = activeSessionId || pendingSessionIdRef.current
      saveSession(knownSessionId, finalMessages).then(saved => {
        const sid = knownSessionId || saved.session_id
        msgCacheRef.current[sid] = finalMessages
        if (!knownSessionId) {
          setActiveSessionId(saved.session_id)
          setSessions(prev => [{ id: saved.session_id, title: saved.title }, ...prev])
        }
      }).catch(() => {})
    }
    if (sseState === 'error') {
      _showToast(sseError || 'Stream error', 'error')
      setMessages(prev => prev.filter(m => m.role !== '__typing__'))
      setSending(false)
    }
  }, [sseState]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Handlers ───────────────────────────────────────────────────────────────

  async function _loadSession(id) {
    if (activeSessionId) {
      msgCacheRef.current[activeSessionId] = messages
    }
    if (runRef.current && runRef.current.sessionId !== id) _stopFollowing()   // it carries on on the server
    if (msgCacheRef.current[id] && !runRef.current) {
      setMessages(msgCacheRef.current[id])
      setActiveSessionId(id)
      resetSSE()
      _pickUp(id)
      return
    }
    setSessionsLoading(true)
    try {
      const data = await getChatSession(id)
      const fetched = data.messages ?? []
      msgCacheRef.current[id] = fetched
      setMessages(fetched)
      setActiveSessionId(id)
    } catch {
      setMessages([])
      setActiveSessionId(id)
    } finally {
      setSessionsLoading(false)
    }
    resetSSE()
    _pickUp(id)
  }

  function handleNewChat() {
    _stopFollowing()
    setActiveSessionId(null)
    setMessages([])
    resetSSE()
  }

  // ── Spark runs ─────────────────────────────────────────────────────────────

  function _newId() {
    return crypto.randomUUID().replace(/-/g, '')
  }

  function _replyText(result) {
    return result?.reply
      || result?.reasoning
      || (result?.skipped ? "I'm here to help with your pipeline, email and meetings. Ask me anything." : null)
      || 'Done.'
  }

  function _stopFollowing() {
    watchRef.current?.abort()
    runRef.current = null
    setSending(false)
    setChatSteps([])
    setChatPartial(null)
  }

  /** A question in this chat still being answered (asked before a reload, or elsewhere): follow it. */
  async function _pickUp(sessionId) {
    if (demo || runRef.current) return
    let run
    try { run = await latestRun(sessionId) } catch { return }
    if (!run || run.status !== 'running' || runRef.current) return
    setSending(true)
    setChatSteps((run.steps || []).filter(s => s.type === 'step' && s.detail).map(s => s.detail))
    setChatPartial(run.partial || null)
    _follow(run.id, sessionId)
  }

  async function _follow(runId, sessionId) {
    watchRef.current?.abort()
    const controller = new AbortController()
    watchRef.current = controller
    runRef.current = { runId, sessionId }
    let end
    try {
      end = await watchRun(runId, (ev) => {
        if (runRef.current?.runId !== runId) return
        if (ev.type === 'step' && ev.detail) setChatSteps(prev => [...prev, ev.detail])
        if (ev.type === 'partial') setChatPartial(ev.text)
      }, controller.signal)
    } catch (err) {
      if (err.name !== 'AbortError') _check(runId, sessionId)   // the connection dropped: ask the server
      return
    }
    if (end.type === 'done') _finish(runId, sessionId, end.result)
    else _reloadChat(runId, sessionId)   // failed or interrupted: the chat has Spark's message about it
  }

  /** Where the run is now: still going (follow it again), answered, or ended. */
  async function _check(runId, sessionId) {
    let run
    try { run = await getRun(runId) } catch {
      setTimeout(() => runRef.current?.runId === runId && _check(runId, sessionId), 5000)   // offline: try again
      return
    }
    if (runRef.current?.runId !== runId) return
    if (run.status === 'running') {
      setChatPartial(run.partial || null)
      setTimeout(() => runRef.current?.runId === runId && _follow(runId, sessionId), 1000)
    } else if (run.status === 'done') {
      _finish(runId, sessionId, run.result)
    } else {
      _reloadChat(runId, sessionId)
    }
  }

  function _finish(runId, sessionId, result) {
    if (runRef.current?.runId !== runId) return
    runRef.current = null
    setMessages(prev => {
      const next = [...prev.filter(m => m.role !== '__typing__'), { role: 'assistant', content: _replyText(result) }]
      msgCacheRef.current[sessionId] = next
      return next
    })
    setSending(false)
    setChatSteps([])
    setChatPartial(null)
    runSeen(runId).catch(() => {})   // shown: no "Spark has answered" push to the phone
  }

  async function _reloadChat(runId, sessionId) {
    if (runRef.current?.runId !== runId) return
    runRef.current = null
    try {
      const data = await getChatSession(sessionId)
      msgCacheRef.current[sessionId] = data.messages ?? []
      setMessages(data.messages ?? [])
    } catch {}
    setSending(false)
    setChatSteps([])
    setChatPartial(null)
  }

  async function handleDeleteSession(id) {
    if (demo) return
    await deleteSession(id).catch(() => {})
    setSessions(prev => prev.filter(s => s.id !== id))
    if (activeSessionId === id) handleNewChat()
  }

  async function handleSend(text) {
    if (!text || sending || demo) return

    // The server saves the question and the answer in the chat (a new chat gets its id here)
    const isNew = !activeSessionId
    const sessionId = activeSessionId || _newId()
    const before = messages
    const nextMessages = [...messages, { role: 'user', content: text }]
    setMessages(nextMessages)
    msgCacheRef.current[sessionId] = nextMessages
    setSending(true)
    setChatSteps([])
    setChatPartial(null)
    if (isNew) {
      setActiveSessionId(sessionId)
      setSessions(prev => [{ id: sessionId, title: text.slice(0, 60) }, ...prev])
    }

    let run
    try {
      run = await startRun(text, sessionId, _newId())
    } catch (err) {
      _showToast(err.message || 'Failed to send', 'error')
      setMessages(before)
      setSending(false)
      if (isNew) {
        setActiveSessionId(null)
        setSessions(prev => prev.filter(s => s.id !== sessionId))
      }
      return
    }
    _follow(run.run_id, sessionId)
  }

  async function handleStartProspecting(instruction) {
    if (demo) { _showToast('Sign in to run prospecting', 'error'); return }
    const token = await getFreshToken()
    await startStream(
      `${FOUNDERS_API_BASE}/api/v1/prospecting/stream`,
      { instruction },
      token,
    )
  }

  async function handleApprove(runId, approvedIds) {
    try {
      const res = await approveProspecting(runId, approvedIds)
      _showToast(res.message || `${approvedIds.length} contacts queued`, 'success')
      resetSSE()
    } catch (err) {
      _showToast(err.message || 'Approval failed', 'error')
    }
  }

  function _showToast(message, type) {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }

  return (
    <ChatContext.Provider value={{
      sessions,
      sessionsLoading,
      activeSessionId,
      messages,
      sending,
      sseState,
      sseEvents,
      hitlData,
      sseError,
      chatSteps,
      chatPartial,
      toast,
      loadSession: _loadSession,
      handleNewChat,
      handleDeleteSession,
      handleSend,
      handleStartProspecting,
      handleApprove,
      showToast: _showToast,
      resetSSE,
    }}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChatContext() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChatContext must be used inside ChatProvider')
  return ctx
}
