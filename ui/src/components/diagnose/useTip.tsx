import { useState, type ReactNode } from 'react'

type TipEvent = React.MouseEvent | React.FocusEvent

/** Tooltip for SVG/HTML charts: wrap the chart in [data-tip-root], call show() from marks. Works from hover and keyboard focus. */
export function useTip() {
  const [tip, setTip] = useState<{ x: number; y: number; content: ReactNode } | null>(null)
  const show = (e: TipEvent, content: ReactNode) => {
    const el = e.currentTarget as Element
    const root = el.closest('[data-tip-root]')?.getBoundingClientRect()
    if (!root) return
    const box = el.getBoundingClientRect()
    setTip({ x: box.left + box.width / 2 - root.left, y: box.top - root.top, content })
  }
  const hide = () => setTip(null)
  const node = tip && (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-20 max-w-64 -translate-x-1/2 -translate-y-full rounded-lg border border-zinc-700 bg-zinc-900/95 px-2.5 py-1.5 text-[11px] leading-snug text-zinc-200 shadow-xl backdrop-blur"
      style={{ left: tip.x, top: tip.y - 10 }}
    >
      {tip.content}
    </div>
  )
  return { show, hide, node }
}
