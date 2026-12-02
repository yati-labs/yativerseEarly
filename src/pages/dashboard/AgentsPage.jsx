import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { streamableMarkdown } from '../../lib/streamableMarkdown'
import remarkGfm from 'remark-gfm'
import {
  Plus, Trash2, Send, Bot, User, Zap, CheckCircle,
  AlertCircle, Loader2, ChevronDown, ChevronUp,
} from 'lucide-react'
import Sidebar from '../../components/dashboard/Sidebar'
import { useAuth } from '../../lib/auth'
import { getEntitlements } from '../../lib/api'
import { useChatContext } from '../../lib/chatContext'

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SessionSidebar({ sessions, activeId, onSelect, onNew, onDelete, loading }) {
  return (
    <div className="flex w-56 shrink-0 flex-col border-r border-flow-ink/10 bg-flow-white">
      <div className="flex items-center justify-between border-b border-flow-ink/10 px-3 py-3">
        <span className="text-xs font-semibold text-flow-ink/70">Chats</span>
        <button
          onClick={onNew}
          className="rounded-lg p-1 text-flow-ink/70 transition hover:bg-flow-ink/[0.05] hover:text-flow-ink"
          title="New chat"
        >
          <Plus size={14} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-1">
        {loading ? (
          <div className="px-3 py-2 text-xs text-flow-ink/75">Loading…</div>
        ) : sessions.length === 0 ? (
          <div className="px-3 py-4 text-center text-xs text-flow-ink/75">No chats yet</div>
        ) : (
          sessions.map((s) => (
            <div
              key={s.id}
              onClick={() => onSelect(s.id)}
              className={`group flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 transition ${
                s.id === activeId ? 'bg-flow-ink/[0.06] text-flow-ink' : 'text-flow-ink/75 hover:bg-flow-ink/[0.05] hover:text-flow-ink'
              }`}
            >
              <span className="min-w-0 truncate text-xs">{s.title || 'New Chat'}</span>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(s.id) }}
                className="shrink-0 opacity-0 transition group-hover:opacity-100 hover:text-flow-danger"
              >
                <Trash2 size={11} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function MessageBubble({ msg }) {
  const isUser = msg.role === 'user'
  const [expanded, setExpanded] = useState(false)

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
        isUser ? 'bg-flow-lilac text-flow-ink' : 'bg-flow-ink/[0.06] text-flow-ink/75'
      }`}>
        {isUser ? <User size={13} /> : <Bot size={13} />}
      </div>
      <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-flow-lilac text-flow-ink'
            : 'border border-flow-ink/10 bg-flow-white text-flow-ink/75'
        }`}>
          {isUser ? msg.content : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p:      ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                ul:     ({ children }) => <ul className="mb-2 ml-4 list-disc space-y-1">{children}</ul>,
                ol:     ({ children }) => <ol className="mb-2 ml-4 list-decimal space-y-1">{children}</ol>,
                li:     ({ children }) => <li>{children}</li>,
                strong: ({ children }) => <strong className="font-semibold text-flow-ink">{children}</strong>,
                em:     ({ children }) => <em className="italic text-flow-ink/75">{children}</em>,
                code:   ({ children }) => <code className="rounded bg-flow-ink/[0.06] px-1 py-0.5 text-xs text-flow-ink/75">{children}</code>,
                h1:     ({ children }) => <h1 className="mb-1 text-base font-bold text-flow-ink">{children}</h1>,
                h2:     ({ children }) => <h2 className="mb-1 text-sm font-bold text-flow-ink">{children}</h2>,
                h3:     ({ children }) => <h3 className="mb-1 text-sm font-semibold text-flow-ink">{children}</h3>,
                // Tables (e.g. a list of contacts) scroll sideways inside the bubble instead of widening it
                table:  ({ children }) => (
                  <div className="mb-2 max-w-full overflow-x-auto rounded-lg border border-flow-ink/10">
                    <table className="w-full border-collapse text-left text-xs">{children}</table>
                  </div>
                ),
                thead:  ({ children }) => <thead className="bg-flow-ink/[0.04] text-flow-ink">{children}</thead>,
                th:     ({ children }) => <th className="whitespace-nowrap px-3 py-2 font-semibold">{children}</th>,
                tr:     ({ children }) => <tr className="border-t border-flow-ink/10 first:border-t-0">{children}</tr>,
                td:     ({ children }) => <td className="px-3 py-1.5 align-top">{children}</td>,
                a:      ({ href, children }) => <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-2">{children}</a>,
                hr:     () => <hr className="my-3 border-flow-ink/10" />,
              }}
            >
              {msg.content}
            </ReactMarkdown>
          )}
        </div>
        {msg.tool_calls && msg.tool_calls.length > 0 && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1 text-xs text-flow-ink/70 hover:text-flow-ink"
          >
            {expanded ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
            {msg.tool_calls.length} tool call{msg.tool_calls.length > 1 ? 's' : ''}
          </button>
        )}
        {expanded && msg.tool_calls && (
          <pre className="max-w-sm overflow-auto rounded-xl border border-flow-ink/10 bg-flow-ink/[0.05] p-3 text-xs text-flow-ink/75">
            {JSON.stringify(msg.tool_calls, null, 2)}
          </pre>
        )}
      </div>
    </div>
  )
}

function ProspectingPanel({ onStart, streaming }) {
  const [instruction, setInstruction] = useState('')
  const [open, setOpen] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    onStart(instruction.trim() || 'Find ICP leads based on my settings')
    setInstruction('')
    setOpen(false)
  }

  return (
    <div className="border-t border-flow-ink/10 px-4 py-3">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          disabled={streaming}
          className="flex items-center gap-2 rounded-xl border border-flow-ink/10 px-4 py-2 text-xs font-medium text-flow-ink/75 transition hover:border-flow-ink/20 hover:text-flow-ink disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Zap size={13} />
          Run Prospecting
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            autoFocus
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="e.g. VP Ops at logistics firms, 50-200 employees…"
            className="flex-1 rounded-xl border border-flow-ink/10 bg-flow-white px-3 py-2 text-xs text-flow-ink placeholder-flow-ink/45 outline-none focus:border-flow-ink/20"
          />
          <button
            type="submit"
            className="rounded-full border border-transparent bg-flow-lilac px-3 py-2 text-xs font-medium text-flow-ink transition hover:bg-flow-lilac"
          >
            Start
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-xl border border-flow-ink/10 px-3 py-2 text-xs text-flow-ink/75 hover:text-flow-ink"
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  )
}

function StreamProgress({ events, state, error }) {
  if (state === 'idle') return null
  return (
    <div className="mx-4 my-2 rounded-xl border border-flow-ink/10 bg-flow-ink/[0.05] p-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-flow-ink/75">
        {state === 'connecting' || state === 'streaming' ? (
          <Loader2 size={12} className="animate-spin" />
        ) : state === 'error' ? (
          <AlertCircle size={12} className="text-flow-danger" />
        ) : (
          <CheckCircle size={12} className="text-flow-success" />
        )}
        Prospecting {state === 'connecting' ? 'connecting…' : state === 'streaming' ? 'running…' : state}
      </div>
      <div className="flex flex-col gap-1">
        {events.map((ev, i) => (
          <div key={i} className="text-xs text-flow-ink/75">
            {ev.type === 'step'    && `→ ${ev.step}${ev.detail ? `: ${ev.detail}` : ''}`}
            {ev.type === 'contact' && `✓ ${ev.name} — ${ev.score}`}
            {ev.type === 'done'    && `Done — ${ev.result?.contacts_saved ?? 0} contacts saved`}
          </div>
        ))}
        {error && <div className="text-xs text-flow-danger">{error}</div>}
      </div>
    </div>
  )
}

function ApprovalPanel({ hitlData, onApprove, onSkip }) {
  const contacts = hitlData?.pending_contacts ?? []
  const [selected, setSelected] = useState(() => new Set(contacts.map((c) => c.id)))

  function toggle(id) {
    setSelected((s) => {
      const next = new Set(s)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="mx-4 my-2 rounded-xl border border-flow-ink/15 bg-flow-stone p-4">
      <p className="mb-3 text-xs font-semibold text-flow-ink">
        {contacts.length} contact{contacts.length !== 1 ? 's' : ''} found — approve for outreach
      </p>
      <div className="mb-4 flex flex-col gap-2">
        {contacts.map((c) => (
          <label key={c.id} className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={selected.has(c.id)}
              onChange={() => toggle(c.id)}
              className="accent-flow-ink"
            />
            <span className="text-xs text-flow-ink/75">
              <span className="font-medium text-flow-ink">{c.name}</span>
              {(c.title || c.company) && (
                <span className="text-flow-ink/75"> — {[c.title, c.company].filter(Boolean).join(' / ')}</span>
              )}
            </span>
          </label>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onApprove(hitlData.run_id, [...selected])}
          disabled={selected.size === 0}
          className="flex items-center gap-1.5 rounded-lg border border-flow-success/30 bg-flow-success/10 px-3 py-1.5 text-xs font-semibold text-flow-success transition hover:bg-flow-success/10 disabled:opacity-40"
        >
          <CheckCircle size={12} />
          Approve {selected.size > 0 ? `(${selected.size})` : ''}
        </button>
        <button
          onClick={onSkip}
          className="rounded-full border border-flow-ink/10 px-3 py-1.5 text-xs text-flow-ink/75 hover:text-flow-ink"
        >
          Skip all
        </button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main page — UI only, all state comes from ChatContext
// ---------------------------------------------------------------------------

export default function AgentsPage() {
  const { logout, demo } = useAuth()
  const [entitlements, setEntitlements] = useState(null)
  const [input, setInput] = useState('')

  const {
    sessions, sessionsLoading, activeSessionId,
    messages, sending,
    sseState, sseEvents, hitlData, sseError,
    chatSteps, chatPartial,
    toast,
    loadSession, handleNewChat, handleDeleteSession,
    handleSend, handleStartProspecting, handleApprove,
    resetSSE,
  } = useChatContext()

  const messagesEndRef = useRef(null)

  // Scroll to bottom on new messages / stream updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sseState, chatSteps.length, Math.floor((chatPartial?.length ?? 0) / 120)])

  // Load entitlements for sidebar label
  useEffect(() => {
    if (demo) { setEntitlements({ planName: 'Founder', status: 'trial' }); return }
    getEntitlements().then(setEntitlements).catch(() => setEntitlements(null))
  }, [demo])

  async function onSubmit(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setInput('')
    await handleSend(text)
  }

  const isStreaming = sseState === 'connecting' || sseState === 'streaming'

  return (
    <div className="flex min-h-screen bg-flow-cream font-body text-flow-ink">
      <Sidebar onLogout={logout} planLabel={entitlements?.planName} planStatus={entitlements?.status} />

      {/* Agents content area */}
      <div className="flex flex-1 overflow-hidden" style={{ height: '100vh' }}>
        {/* Session sidebar */}
        <SessionSidebar
          sessions={sessions}
          activeId={activeSessionId}
          onSelect={loadSession}
          onNew={handleNewChat}
          onDelete={handleDeleteSession}
          loading={sessionsLoading && sessions.length === 0}
        />

        {/* Chat area */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center border-b border-flow-ink/10 px-5 py-3">
            <Bot size={16} className="mr-2 text-flow-ink/70" />
            <span className="text-sm font-semibold text-flow-ink/75">Spark</span>
            {demo && <span className="ml-3 text-xs text-flow-ink/70">· sample data</span>}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-5">
            {messages.length === 0 && sseState === 'idle' ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                <Bot size={32} className="text-flow-ink/45" />
                <p className="text-sm text-flow-ink/70">Ask anything or run prospecting to find new leads.</p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  {['What deals need attention?', 'Summarise my pipeline', 'Find VP Ops leads in logistics'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setInput(s)}
                      className="rounded-lg border border-flow-ink/10 px-3 py-1.5 text-xs text-flow-ink/75 transition hover:border-flow-ink/20 hover:text-flow-ink"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {messages.map((msg, i) => (
                  <MessageBubble key={i} msg={msg} />
                ))}
                {sending && (
                  <div className="flex gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-flow-ink/[0.06]">
                      <Loader2 size={13} className="animate-spin text-flow-ink/75" />
                    </div>
                    <div className="flex flex-col gap-1 rounded-flow-md bg-flow-white px-4 py-2.5 text-sm text-flow-ink/70">
                      <span className="text-flow-ink/75">
                        {chatPartial ? 'Writing…' : chatSteps.length ? chatSteps[chatSteps.length - 1] : 'Thinking…'}
                      </span>
                    </div>
                  </div>
                )}
                {/* The answer as Spark writes it, never showing half-written Markdown */}
                {sending && chatPartial && (
                  <MessageBubble msg={{ role: 'assistant', content: streamableMarkdown(chatPartial) }} />
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* SSE progress */}
          {sseState !== 'idle' && (
            <StreamProgress events={sseEvents} state={sseState} error={sseError} />
          )}

          {/* HITL approval panel */}
          {sseState === 'pending_approval' && hitlData && (
            <ApprovalPanel
              hitlData={hitlData}
              onApprove={handleApprove}
              onSkip={resetSSE}
            />
          )}

          {/* Company selection panel */}
          {sseState === 'pending_company_selection' && hitlData && (
            <div className="mx-4 my-2 rounded-xl border border-flow-ink/10 bg-flow-white p-4 text-xs text-flow-ink/75">
              Company selection panel — {hitlData.companies?.length ?? 0} companies found.
              <button onClick={resetSSE} className="ml-3 text-flow-ink/75 underline hover:text-flow-ink">Dismiss</button>
            </div>
          )}

          {/* Prospecting launcher */}
          <ProspectingPanel onStart={handleStartProspecting} streaming={isStreaming} />

          {/* Chat input */}
          <form onSubmit={onSubmit} className="flex items-center gap-3 border-t border-flow-ink/10 px-4 py-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={demo ? 'Sign in to chat with AI agents…' : 'Ask anything…'}
              disabled={demo || sending}
              className="flex-1 rounded-xl border border-flow-ink/10 bg-flow-white px-4 py-2.5 text-sm text-flow-ink placeholder-flow-ink/45 outline-none focus:border-flow-ink/20 disabled:cursor-not-allowed disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending || demo}
              className="flex items-center justify-center rounded-xl border border-flow-ink/10 p-2.5 text-flow-ink/75 transition hover:border-flow-ink/20 hover:text-flow-ink disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      </div>

      {toast && (
        <div className={`fixed bottom-6 right-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl ${
          toast.type === 'success'
            ? 'border-flow-success/30 bg-flow-success/10 text-flow-success'
            : 'border-flow-coral/50 bg-flow-coral/15 text-flow-danger'
        }`}>
          {toast.type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
          {toast.message}
        </div>
      )}
    </div>
  )
}
