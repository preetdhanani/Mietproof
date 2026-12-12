import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, FastForward, Loader2, Sparkles, Square } from 'lucide-react'
import type { Draft, PipelineTrace, TraceStage } from '../../types'
import { stageTitle, stepOf, summarize, type StepId, type StepState } from '../../lib/pipeline'
import { fmtInt, fmtMs } from '../../lib/text'
import { StatusIcon } from '../diagnose/ui'
import { Bm25Thought, GateThought, PromptThought, QueryThought, SemanticThought, VerifyThought } from './thinking/Visuals'
import { RerankThought } from './thinking/RerankThought'

interface ThinkingBlockProps {
  trace: PipelineTrace | null
  /** how many trace stages the replay has shown so far */
  shown: number
  steps: StepState[]
  drafts: Record<number, Draft>
  streaming: number | null
  /** the request is still running on the backend */
  live: boolean
  /** the feed is still working (request running or replay not finished) */
  active: boolean
  /** play the step animations */
  animate: boolean
  failed: boolean
  onSkip?: () => void
  /** stop the whole request, not just the replay */
  onStop?: () => void
  onOpen: (step: StepId | 'overview') => void
}

function statusOf(stage: TraceStage) {
  if (stage.stage === 'refusal') return 'fail' as const
  // A declined question is not a success for the person who asked it - it wears
  // the user's amber, not the system's green.
  if (stage.stage === 'out_of_scope_response') return 'warn' as const
  if (stage.passed === false || stage.verification_passed === false) return 'warn' as const
  return 'done' as const
}

/** The body under a step: the real queries and results for that stage. */
function Body({ stage, trace, animate }: { stage: TraceStage; trace: PipelineTrace | null; animate: boolean }) {
  switch (stage.stage) {
    case 'query_enrichment':
      return <QueryThought stage={stage} animate={animate} />
    case 'bm25_retrieval':
      return <Bm25Thought stage={stage} animate={animate} />
    case 'dense_retrieval':
      return <SemanticThought stage={stage} animate={animate} />
    case 'hybrid_fusion':
      return <RerankThought stage={stage} trace={trace} animate={animate} />
    case 'out_of_scope_floor':
      return <GateThought stage={stage} animate={animate} />
    case 'prompt_assembly':
      return <PromptThought stage={stage} trace={trace} animate={animate} />
    case 'citation_assembly': {
      const gens = (trace?.stages ?? []).filter((s) => s.stage.startsWith('generation_attempt_'))
      const checks = (gens.at(-1)?.verification_checks ?? []) as Array<{ kind: string; target: string; passed: boolean; detail: string }>
      return <VerifyThought checks={checks} animate={animate} />
    }
    default:
      if (stage.stage.startsWith('generation_attempt_')) return <GenerationBody stage={stage} />
      return <p className="text-zinc-400">{summarize(stage)}</p>
  }
}

function GenerationBody({ stage }: { stage: TraceStage }) {
  const reasoning = (stage.reasoning as string | undefined) ?? ''
  const failures = (stage.verification_failures ?? []) as string[]
  const usage = (stage.usage ?? {}) as { prompt_tokens?: number; completion_tokens?: number }
  return (
    <div className="space-y-1.5">
      <p className="text-[11px] text-zinc-400">
        first token after {fmtMs(stage.ttft_ms as number | undefined)} · finished in {fmtMs(stage.duration_ms)}
        {usage.prompt_tokens ? ` · ${fmtInt(usage.prompt_tokens)} tokens in, ${fmtInt(usage.completion_tokens)} out` : ''}
      </p>
      {reasoning && <Reasoning text={reasoning} defaultOpen={false} />}
      {!stage.verification_passed && failures.length > 0 && (
        <ul className="space-y-0.5 text-[11px] text-amber-300">
          {failures.map((f) => (
            <li key={f}>· {f} - asking the model again with this feedback</li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Reasoning({ text, defaultOpen }: { text: string; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div>
      <button onClick={() => setOpen(!open)} className="text-[11px] text-zinc-400 hover:text-zinc-300">
        {open ? 'Hide' : 'Show'} the model's reasoning
      </button>
      {open && <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap border-l-2 border-zinc-800 pl-2 italic leading-relaxed text-zinc-400">{text}</p>}
    </div>
  )
}

/** The model's live thinking, hidden behind a labeled toggle: reassurance first, machine poetry on demand. */
function ThinkingTail({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-1">
      <button onClick={() => setOpen(!open)} className="text-[11px] text-zinc-400 hover:text-zinc-200">
        {open ? 'Hide' : 'Show'} the model's thinking
      </button>
      {open && (
        <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap border-l-2 border-zinc-800 pl-2 italic leading-relaxed text-zinc-400">
          {tail(text, 480)}
        </p>
      )}
    </div>
  )
}

function Node({ icon, title, ms, onOpen, children }: { icon: ReactNode; title: string; ms?: string; onOpen?: () => void; children?: ReactNode }) {
  return (
    <li className="relative pl-6 animate-fade-up">
      <span className="absolute left-0 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-950">{icon}</span>
      <div className="flex items-baseline gap-2">
        <span className="font-medium text-zinc-200">{title}</span>
        {ms && <span className="font-mono text-[11px] text-zinc-400">{ms}</span>}
        {onOpen && (
          <button onClick={onOpen} className="ml-auto text-[11px] text-zinc-400 hover:text-zinc-200">
            details →
          </button>
        )}
      </div>
      {children && <div className="mt-1.5">{children}</div>}
    </li>
  )
}

/** The last part of a growing text, so the live view shows what is new. */
function tail(text: string, chars: number) {
  return text.length > chars ? '…' + text.slice(text.length - chars) : text
}

/**
 * DeepSeek-style thinking feed: every pipeline step with the real query it
 * ran and what it found - keyword hits, semantic hits, the re-ranking, the
 * prompt, the model's reasoning, the checks - shown one by one, then the
 * answer below it.
 */
export function ThinkingBlock({
  trace,
  shown,
  steps,
  drafts,
  streaming,
  live,
  active,
  animate,
  failed,
  onSkip,
  onStop,
  onOpen,
}: ThinkingBlockProps) {
  const [open, setOpen] = useState(active)
  // The answer is the deliverable: the moment it renders, the feed yields the
  // stage and collapses to its summary pill (per-step details stay reachable).
  const wasActive = useRef(active)
  useEffect(() => {
    if (wasActive.current && !active) setOpen(false)
    wasActive.current = active
  }, [active])
  const stages = (trace?.stages ?? []).slice(0, shown)
  const caughtUp = shown >= (trace?.stages.length ?? 0)
  const draft = streaming !== null ? drafts[streaming] : undefined
  const totalMs = trace?.total_ms
  const current = active && stages.length > 0 ? stageTitle(stages.at(-1)!) : null
  const waitingOn = steps.find((s) => s.status === 'running')

  return (
    <div className="text-xs">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-1.5 hover:border-zinc-700"
        >
          {active ? <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" /> : <Sparkles className="h-3.5 w-3.5 text-zinc-400" />}
          <span className={active ? 'shimmer-text font-medium' : 'font-medium text-zinc-300'}>
            {active
              ? (current ?? 'Thinking…')
              : failed
                ? `Failed · ${trace?.stages.length ?? 0} step${trace?.stages.length === 1 ? '' : 's'}`
                : `${totalMs !== undefined ? `Thought for ${fmtMs(totalMs)}` : 'Thought'} · ${trace?.stages.length ?? 0} step${trace?.stages.length === 1 ? '' : 's'}`}
          </span>
          <ChevronDown className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {active && animate && onSkip && (
          <button onClick={onSkip} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200">
            <FastForward className="h-3 w-3" /> skip
          </button>
        )}
        {live && onStop && (
          <button
            onClick={onStop}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-700 px-1.5 py-1 text-[11px] text-zinc-300 hover:border-zinc-500 hover:text-zinc-100"
          >
            <Square className="h-2.5 w-2.5 fill-current" /> stop
          </button>
        )}
      </div>
      {/* screen readers hear the step names only, not every number */}
      <span className="sr-only" aria-live="polite">
        {active ? (current ?? '') : failed ? 'Request stopped' : 'Answer ready'}
      </span>

      {open && (
        <ol className="relative mt-3 ml-2 space-y-4 overflow-x-clip before:absolute before:bottom-1 before:left-[7px] before:top-1 before:w-px before:bg-zinc-800">
          {stages.map((stage, i) => {
            const step = stepOf(stage)
            return (
              <Node
                key={`${stage.stage}-${i}`}
                icon={<StatusIcon status={statusOf(stage)} className="h-3.5 w-3.5" />}
                title={stageTitle(stage)}
                ms={fmtMs(stage.duration_ms)}
                onOpen={step ? () => onOpen(step) : undefined}
              >
                <Body stage={stage} trace={trace} animate={animate} />
              </Node>
            )
          })}

          {live && caughtUp && draft && (
            <Node icon={<Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-300" />} title="LLM is answering" onOpen={() => onOpen('llm')}>
              <p className="text-[11px] text-zinc-400">
                {draft.content
                  ? `writing the answer… ${fmtInt(draft.content.length)} characters (checked before it is shown)`
                  : 'reasoning…'}
              </p>
              {draft.reasoning && <ThinkingTail text={draft.reasoning} />}
            </Node>
          )}
          {live && caughtUp && !draft && (
            <Node icon={<Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-300" />} title={waitingOn ? `${waitingOn.def.label}…` : 'Connecting to the backend…'} />
          )}
          {animate && !caughtUp && (
            <li className="pl-6 text-[11px] text-zinc-400">replaying the backend's steps at reading speed - real timings shown on each step</li>
          )}
          {!active && (
            <li className="pl-6">
              <button onClick={() => onOpen('overview')} className="text-[11px] text-emerald-400/90 hover:text-emerald-300">
                Open the full diagnosis →
              </button>
            </li>
          )}
        </ol>
      )}
    </div>
  )
}
