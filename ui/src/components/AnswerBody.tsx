import { useState } from 'react'
import { Check, Copy, ExternalLink, Info, Languages, ShieldAlert, ShieldCheck } from 'lucide-react'
import ReactMarkdown, { type Components } from 'react-markdown'
import type { AskResponse } from '../types'
import { para } from '../lib/text'

const BEHAVIOR_LABELS: Record<string, { label: string; className: string; icon: 'ok' | 'alert' | 'info' }> = {
  answer: { label: 'verified answer', className: 'border-emerald-500/25 text-emerald-300', icon: 'ok' },
  out_of_scope: { label: 'outside rental law', className: 'border-amber-500/25 text-amber-300', icon: 'alert' },
  german_input: { label: 'answered in German', className: 'border-emerald-500/25 text-emerald-300', icon: 'info' },
  refusal: { label: 'not verified - nearest paragraphs', className: 'border-rose-500/25 text-rose-300', icon: 'alert' },
}

/** In-scope starters offered after a decline, so recovery is one click. */
const RECOVERY_EXAMPLES = [
  'How much notice must I give before ending my lease?',
  'Can my landlord keep my deposit?',
]

/** [n] markers in the answer become links to their source card below. */
const mdComponents: Components = {
  a({ href, children }) {
    if (href && /^#cite-\d{1,2}$/.test(href)) {
      return (
        <a href={href} title="Show the source" className="mx-px rounded bg-zinc-700/80 px-1 font-mono text-[11px] text-zinc-100 hover:bg-zinc-600">
          {children}
        </a>
      )
    }
    return (
      <a href={href} target="_blank" rel="noreferrer" className="underline decoration-zinc-600 underline-offset-2 hover:text-zinc-50">
        {children}
      </a>
    )
  },
}

/** The verified answer and everything under it: badge, prose, gap note, sources, disclaimer. */
export function AnswerBody({ response, content, onAsk }: { response: AskResponse; content: string; onAsk?: (question: string) => void }) {
  const [copied, setCopied] = useState(false)
  const behavior = BEHAVIOR_LABELS[response.behavior]
  // [1] in the markdown becomes [1](#cite-1), rendered as a chip that scrolls
  // to the matching source card. A link already followed by ( is left alone.
  const withCiteLinks = content.replace(/\[(\d{1,2})\](?!\()/g, '[$1](#cite-$1)')
  const declined = response.behavior === 'out_of_scope'

  const copy = () => {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <div className="space-y-3 animate-fade-up">
      {behavior && (
        <div className="flex items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] ${behavior.className}`}>
            {behavior.icon === 'ok' ? <ShieldCheck className="h-3 w-3" /> : behavior.icon === 'info' ? <Languages className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
            {behavior.label}
          </span>
          <button
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
            aria-label={copied ? 'Answer copied' : 'Copy the answer'}
          >
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            {copied ? 'copied' : 'copy'}
          </button>
        </div>
      )}
      <div className="answer-markdown text-sm leading-relaxed text-zinc-200">
        <ReactMarkdown components={mdComponents}>{withCiteLinks}</ReactMarkdown>
      </div>

      {response.gap_note && (
        <div className="flex max-w-prose gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
          <p className="text-xs leading-relaxed text-zinc-400 [text-wrap:pretty]">{response.gap_note}</p>
        </div>
      )}

      {declined && onAsk && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5">
          <p className="text-[11px] text-zinc-400">Try one of these instead:</p>
          <div className="mt-1.5 flex flex-col items-start gap-1">
            {RECOVERY_EXAMPLES.map((q) => (
              <button
                key={q}
                onClick={() => onAsk(q)}
                className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-left text-xs text-zinc-200 transition-colors hover:border-emerald-500/40 hover:bg-zinc-900"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {response.citations.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Sources</p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {response.citations.map((c) => (
              <a
                key={`${c.index}-${c.paragraph}-${c.absatz}`}
                id={`cite-${c.index}`}
                href={c.deep_link}
                target="_blank"
                rel="noreferrer"
                className="group block scroll-mt-16 rounded-lg border border-zinc-800 bg-zinc-900/60 p-2.5 transition-colors hover:border-zinc-600"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded bg-zinc-700/80 px-1 font-mono text-[11px] text-zinc-100">[{c.index}]</span>
                  <span className="font-mono text-[11px] text-zinc-200">{para(c.paragraph, c.absatz)} BGB</span>
                  <ExternalLink className="ml-auto h-3 w-3 text-zinc-600 group-hover:text-zinc-300" />
                </div>
                <p className="mt-1.5 line-clamp-2 text-[11px] italic leading-relaxed text-zinc-400">„{c.german_text}"</p>
                {c.gloss_en && <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-400">{c.gloss_en}</p>}
              </a>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-zinc-400 [text-wrap:pretty]">
        {response.disclaimer} · Stand {response.corpus_stand_date}
      </p>
    </div>
  )
}
