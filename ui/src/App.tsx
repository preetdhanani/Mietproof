import { useCallback, useEffect, useRef, useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { ChatArea } from './components/ChatArea'
import { AnswerBody } from './components/AnswerBody'
import { DiagnosePanel, type TabId } from './components/diagnose/DiagnosePanel'
import { useSessions } from './hooks/useSessions'
import { useLiveRun } from './hooks/useLiveRun'
import { askStream } from './api'
import type { ChatMessage } from './types'

export default function App() {
  const { sessions, active, activeId, setActiveId, createSession, deleteSession, appendMessage, updateMessage } =
    useSessions()
  const { run, start, push, finish } = useLiveRun()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // Below xl the panel is a drawer; "wide" turns it into a workbench beside a
  // narrow answer column, so the evidence and the answer stay on one screen.
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [wide, setWide] = useState(false)
  const [focus, setFocus] = useState<{ tab: TabId; nonce: number } | undefined>()
  // Only the newest answer replays its steps; asking again finishes older replays.
  const [replayId, setReplayId] = useState<string | null>(null)
  const abort = useRef<AbortController | null>(null)

  const ask = useCallback(
    async (question: string, assistantId: string, sessionId: string) => {
      const controller = new AbortController()
      abort.current = controller
      setSelectedId(assistantId)
      setReplayId(assistantId)
      setFocus(undefined)
      start(sessionId, assistantId, question)
      try {
        const response = await askStream(question, sessionId, push, controller.signal)
        finish()
        updateMessage(sessionId, assistantId, {
          content: response.answer,
          response,
          error: undefined,
          errorStatus: undefined,
          stopped: undefined,
        })
      } catch (e) {
        const partial = finish()
        if (controller.signal.aborted) {
          updateMessage(sessionId, assistantId, {
            stopped: true,
            error: undefined,
            errorStatus: undefined,
            liveTrace: partial?.trace?.stages.length ? partial.trace : undefined,
          })
        } else {
          updateMessage(sessionId, assistantId, {
            error: e instanceof Error ? e.message : 'request failed',
            errorStatus: e instanceof Error && 'status' in e ? (e as { status?: number }).status : undefined,
            stopped: false,
            liveTrace: partial?.trace?.stages.length ? partial.trace : undefined,
          })
        }
      } finally {
        if (abort.current === controller) abort.current = null
      }
    },
    [start, push, finish, updateMessage],
  )

  const handleSubmit = useCallback(
    async (question: string, retryOf?: string) => {
      // Ensure a session exists before appending (createSession sets activeId,
      // but `active` still points at the old session in this closure).
      const session = active ?? createSession()
      if (retryOf) {
        // A retry reruns into the same assistant message, below the same question.
        updateMessage(session.id, retryOf, {
          content: '',
          response: undefined,
          error: undefined,
          errorStatus: undefined,
          stopped: undefined,
        })
        await ask(question, retryOf, session.id)
        return
      }
      appendMessage(session.id, { id: crypto.randomUUID(), role: 'user', content: question, timestamp: Date.now() })
      const assistantId = crypto.randomUUID()
      appendMessage(session.id, { id: assistantId, role: 'assistant', content: '', timestamp: Date.now() })
      await ask(question, assistantId, session.id)
    },
    [active, createSession, appendMessage, updateMessage, ask],
  )

  const stop = useCallback(() => abort.current?.abort(), [])

  // Drawers are modal below their breakpoint: focus moves in, Tab stays
  // inside, Escape closes, and focus returns to wherever it came from.
  const drawerRef = useRef<HTMLDivElement>(null)
  const navDrawerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!drawerOpen && !navOpen) return
    const previous = document.activeElement as HTMLElement | null
    ;(drawerOpen ? drawerRef.current : navDrawerRef.current)?.focus()
    return () => previous?.focus()
  }, [drawerOpen, navOpen])

  // Escape also leaves wide mode - a full-screen state needs a keyboard exit.
  useEffect(() => {
    if (!wide) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWide(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [wide])

  const trapKeys = (e: React.KeyboardEvent, container: HTMLDivElement | null, onClose: () => void) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== 'Tab' || !container) return
    const focusables = container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])',
    )
    if (focusables.length === 0) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const messages = active?.messages ?? []
  const assistants = messages.filter((m) => m.role === 'assistant')
  const selected: ChatMessage | null = assistants.find((m) => m.id === selectedId) ?? assistants.at(-1) ?? null
  const selectedLive = run && selected && run.messageId === selected.id ? run : null

  const inspect = (messageId: string, tab: TabId) => {
    setSelectedId(messageId)
    setFocus((f) => ({ tab, nonce: (f?.nonce ?? 0) + 1 }))
    setDrawerOpen(true)
  }

  // Retry resubmits the question that produced this assistant message.
  const retry = (messageId: string) => {
    const idx = messages.findIndex((m) => m.id === messageId)
    const question = idx > 0 && messages[idx - 1].role === 'user' ? messages[idx - 1].content : null
    if (question) void handleSubmit(question, messageId)
  }

  const panel = (closable: boolean) => (
    <DiagnosePanel
      key={selected?.id ?? 'intro'}
      message={selected}
      live={selectedLive}
      wide={wide}
      focus={focus}
      onToggleWide={() => setWide(!wide)}
      onClose={closable ? () => (wide ? setWide(false) : setDrawerOpen(false)) : undefined}
    />
  )

  const answerColumn = (
    <aside className="flex h-full flex-col bg-zinc-950" aria-label="Answer">
      <header className="flex h-14 shrink-0 items-center border-b border-zinc-800 px-4">
        <h2 className="text-sm font-semibold text-zinc-100">Answer</h2>
        <p className="ml-auto truncate text-[11px] text-zinc-400">{active && active.messages.length > 0 ? active.title : 'New chat'}</p>
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {selected?.response ? (
          <AnswerBody response={selected.response} content={selected.content} />
        ) : (
          <p className="text-sm leading-relaxed text-zinc-400">Ask a question and its verified answer stays pinned here while you diagnose the run.</p>
        )}
      </div>
    </aside>
  )

  return (
    <div className="flex h-full">
      {!wide && (
        <Sidebar sessions={sessions} activeId={activeId} onSelect={setActiveId} onNew={createSession} onDelete={deleteSession} />
      )}
      <ChatArea
        session={active}
        live={run}
        loading={run !== null}
        hidden={wide}
        replayId={replayId}
        onSubmit={handleSubmit}
        onStop={stop}
        onRetry={retry}
        onInspect={inspect}
        onNew={createSession}
        onOpenPanel={() => setDrawerOpen(true)}
        onOpenNav={() => setNavOpen(true)}
      />
      {wide ? (
        <>
          <div className="hidden w-[360px] shrink-0 border-r border-zinc-800 md:block">{answerColumn}</div>
          <div className="min-w-0 flex-1">{panel(true)}</div>
        </>
      ) : (
        <>
          <div className="hidden w-[540px] shrink-0 border-l border-zinc-800 xl:block">{panel(false)}</div>
          {drawerOpen && (
            <div
              className="fixed inset-0 z-40 flex justify-end xl:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Diagnose panel"
              onKeyDown={(e) => trapKeys(e, e.currentTarget as HTMLDivElement, () => setDrawerOpen(false))}
            >
              <button className="absolute inset-0 bg-black/60 animate-fade-in" aria-label="Close panel" onClick={() => setDrawerOpen(false)} />
              <div
                ref={drawerRef}
                tabIndex={-1}
                className="relative h-full w-full max-w-[600px] border-l border-zinc-800 shadow-2xl animate-fade-in outline-none"
              >
                {panel(true)}
              </div>
            </div>
          )}
          {navOpen && (
            <div
              className="fixed inset-0 z-40 flex justify-start md:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Conversations"
              onKeyDown={(e) => trapKeys(e, e.currentTarget as HTMLDivElement, () => setNavOpen(false))}
            >
              <button className="absolute inset-0 bg-black/60 animate-fade-in" aria-label="Close conversations" onClick={() => setNavOpen(false)} />
              <div
                ref={navDrawerRef}
                tabIndex={-1}
                className="relative h-full w-64 border-r border-zinc-800 shadow-2xl animate-fade-in outline-none"
              >
                <Sidebar
                  sessions={sessions}
                  activeId={activeId}
                  onSelect={(id) => {
                    setActiveId(id)
                    setNavOpen(false)
                  }}
                  onNew={() => {
                    createSession()
                    setNavOpen(false)
                  }}
                  onDelete={deleteSession}
                  inDrawer
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
