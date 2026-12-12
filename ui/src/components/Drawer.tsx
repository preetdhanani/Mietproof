import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'

/** Modal drawer below its breakpoint: a scrim, focus moves in, Tab stays
 * inside, Escape closes, and focus returns to wherever it came from. */
export function Drawer({
  label,
  side,
  onClose,
  className = '',
  panelClassName = '',
  children,
}: {
  label: string
  /** which edge the panel is docked to */
  side: 'left' | 'right'
  onClose: () => void
  /** extra classes on the full-screen layer, e.g. the breakpoint guard */
  className?: string
  panelClassName?: string
  children: ReactNode
}) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    panelRef.current?.focus()
    return () => previous?.focus()
  }, [])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== 'Tab') return
    const focusables = e.currentTarget.querySelectorAll<HTMLElement>(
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

  return (
    <div
      className={`fixed inset-0 z-40 flex ${side === 'right' ? 'justify-end' : 'justify-start'} ${className}`}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      <button className="absolute inset-0 bg-black/60 animate-fade-in" aria-label={`Close ${label.toLowerCase()}`} onClick={onClose} />
      <div ref={panelRef} tabIndex={-1} className={`relative h-full outline-none shadow-2xl animate-fade-in ${panelClassName}`}>
        {children}
      </div>
    </div>
  )
}
