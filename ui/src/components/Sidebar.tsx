import { useEffect, useRef, useState } from 'react'
import { Check, MessageSquare, Plus, Scale, Trash2 } from 'lucide-react'
import type { ChatSession } from '../types'

interface SidebarProps {
  sessions: ChatSession[]
  activeId: string | null
  onSelect: (id: string) => void
  onNew: () => void
  onDelete: (id: string) => void
  /** rendered inside the mobile drawer instead of the desktop rail */
  inDrawer?: boolean
}

/** How long the delete button stays armed before it resets itself (ms). */
const CONFIRM_RESET_MS = 2500

function DeleteButton({ onDelete, title }: { onDelete: () => void; title: string }) {
  const [armed, setArmed] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const click = () => {
    if (armed) {
      window.clearTimeout(timer.current)
      setArmed(false)
      onDelete()
      return
    }
    setArmed(true)
    timer.current = window.setTimeout(() => setArmed(false), CONFIRM_RESET_MS)
  }

  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        click()
      }}
      onBlur={() => setArmed(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setArmed(false)
      }}
      className={`p-1 rounded transition-colors focus-visible:opacity-100 ${
        armed ? 'opacity-100 bg-rose-500/15 text-rose-300' : 'opacity-0 group-hover:opacity-100 hover:bg-zinc-700'
      }`}
      aria-label={armed ? `Confirm: delete ${title}` : `Delete ${title}`}
      title={armed ? 'Click again to delete' : 'Delete chat'}
    >
      {armed ? <Check className="h-3 w-3" /> : <Trash2 className="h-3 w-3" />}
    </button>
  )
}

export function Sidebar({ sessions, activeId, onSelect, onNew, onDelete, inDrawer }: SidebarProps) {
  return (
    <aside
      className={`${inDrawer ? 'flex' : 'hidden md:flex'} w-64 shrink-0 flex-col border-r border-zinc-800 bg-zinc-950`}
    >
      <div className="flex items-center gap-2 px-4 h-14 shrink-0 border-b border-zinc-800">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
          <Scale className="h-4 w-4 text-emerald-400" />
        </div>
        <div className="min-w-0">
          <h1 className="text-base font-semibold text-zinc-100 leading-tight">Mietproof</h1>
          <p className="text-xs text-zinc-400 leading-tight">German rental law, in English</p>
        </div>
      </div>

      <div className="p-3">
        <button
          onClick={onNew}
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/60 px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:border-zinc-600 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New chat
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5" aria-label="Conversations">
        {sessions.length === 0 && (
          <p className="px-2 py-4 text-xs text-zinc-400 text-center">No conversations yet</p>
        )}
        {sessions.map((s) => (
          <div
            key={s.id}
            className={`group flex items-center gap-2 rounded-lg px-2 py-2 cursor-pointer transition-colors ${
              s.id === activeId ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
            }`}
            onClick={() => onSelect(s.id)}
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <span className="flex-1 truncate text-xs">{s.title}</span>
            <DeleteButton onDelete={() => onDelete(s.id)} title={s.title} />
          </div>
        ))}
      </nav>

      <div className="border-t border-zinc-800 px-4 py-3">
        <p className="text-xs text-zinc-400 leading-relaxed [text-wrap:pretty]">
          General statutory information only - not legal advice. Corpus: BGB §§ 535-580a.
        </p>
      </div>
    </aside>
  )
}
