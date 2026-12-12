import { useMemo } from 'react'
import { useReveal } from '../hooks/useReveal'
import { CircleSlash, Scale, XCircle } from 'lucide-react'
import type { ChatMessage, LiveRun } from '../types'
import { stepStates, type StepId } from '../lib/pipeline'
import { describeError } from '../api'
import { ThinkingBlock } from './chat/ThinkingBlock'
import { AnswerBody } from './AnswerBody'

interface MessageBubbleProps {
  message: ChatMessage
  /** the in-flight run, when it belongs to this message */
  live: LiveRun | null
  /** this is the answer to the question just asked: replay its steps before showing it */
  replay: boolean
  /** a request is running somewhere, so retries wait */
  busy: boolean
  onRetry: (messageId: string) => void
  /** stop the request running for this message */
  onStop: () => void
  /** ask a new question from inside this message (the decline's way back) */
  onAsk: (question: string) => void
  onInspect: (step: StepId | 'overview') => void
}

function AssistantAvatar() {
  return (
    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900">
      <Scale className="h-3.5 w-3.5 text-emerald-400" />
    </div>
  )
}

function RetryButton({ onRetry, busy }: { onRetry: () => void; busy: boolean }) {
  return (
    <button
      onClick={onRetry}
      disabled={busy}
      className="mt-2 rounded-lg border border-zinc-600 px-2.5 py-1 text-xs font-medium text-zinc-100 transition-colors hover:border-zinc-400 disabled:opacity-40"
    >
      Ask again
    </button>
  )
}

export function MessageBubble({ message, live, replay, busy, onRetry, onStop, onAsk, onInspect }: MessageBubbleProps) {
  const trace = live?.trace ?? message.response?.trace ?? message.liveTrace ?? null
  const finished = Boolean(message.response)
  const failed = Boolean(message.error)
  const isLive = Boolean(live) && !finished && !failed
  // The stage list is the same before and after the result lands (live trace,
  // then response.trace), so the replay position carries across that switch.
  const reveal = useReveal(message.id, trace?.stages ?? [], replay && !failed, finished)
  const answerVisible = finished && reveal.done
  const active = isLive || (finished && !answerVisible)
  const steps = useMemo(
    () => stepStates(trace, finished, failed, isLive && live?.streaming !== null),
    [trace, finished, failed, isLive, live?.streaming],
  )
  const failure = message.error ? describeError(message.error, message.errorStatus) : null

  if (message.role === 'user') {
    return (
      <div className="flex justify-end px-4 py-3 animate-fade-up">
        <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-zinc-800 px-4 py-2.5 text-sm leading-relaxed text-zinc-100">
          {message.content}
        </div>
      </div>
    )
  }

  const response = message.response

  return (
    <div className="flex px-4 py-3 animate-fade-up">
      <div className="flex w-full min-w-0 items-start gap-3">
        <AssistantAvatar />
        <div className="min-w-0 flex-1 space-y-3">
          {(trace || isLive) && (
            <ThinkingBlock
              trace={trace}
              shown={reveal.shown}
              steps={steps}
              drafts={live?.drafts ?? {}}
              streaming={live?.streaming ?? null}
              live={isLive}
              active={active}
              animate={!reveal.skipped && (reveal.animating || (replay && isLive && !failed))}
              failed={failed}
              onSkip={reveal.skip}
              onStop={isLive ? onStop : undefined}
              onOpen={onInspect}
            />
          )}

          {message.stopped && !failed && (
            <div className="flex items-start gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-zinc-300" role="status">
              <CircleSlash className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
              <div className="min-w-0">
                <p>Stopped. You cancelled this request.</p>
                <RetryButton onRetry={() => onRetry(message.id)} busy={busy} />
              </div>
            </div>
          )}

          {failure && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200" role="alert">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <div className="min-w-0">
                <p>{failure.title}</p>
                {failure.detail && <p className="mt-1 font-mono text-[11px] leading-relaxed text-rose-300/70">{failure.detail}</p>}
                <RetryButton onRetry={() => onRetry(message.id)} busy={busy} />
              </div>
            </div>
          )}

          {response && answerVisible && <AnswerBody response={response} content={message.content} onAsk={onAsk} />}
        </div>
      </div>
    </div>
  )
}
