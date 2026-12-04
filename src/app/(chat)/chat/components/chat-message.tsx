import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { renderMarkdown } from './render-markdown'
import { CitationChips } from './citation-chips'
import type { ChatMessageVM } from './use-chat-session'

export interface ChatMessageProps {
  message: ChatMessageVM
}

/** One turn of the ledger transcript — a ruled row with the speaker in a fixed left column, not a
 *  bubble. Covers every per-message state this phase's states requirement lists: thinking
 *  (streaming, no text yet), streaming (partial text), grounded-done (text + citation chips), and
 *  "nothing-found" (grounded === false: a quieter, muted treatment with no citation chips — see
 *  docs/API.md §3.8's `grounded` flag). The parent separates rows with `divide-y`. */
export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'
  const isThinking = !isUser && message.streaming && message.content.length === 0
  const isUngrounded = !isUser && !message.streaming && message.grounded === false

  return (
    <div className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4 py-4">
      <span className="pt-1 font-mono text-xs text-muted-foreground">
        {isUser ? 'You' : 'Sieve'}
      </span>
      <div
        className={cn(
          'min-w-0 text-base break-words',
          isUser ? 'font-medium whitespace-pre-wrap text-foreground' : 'leading-relaxed',
          isUngrounded && 'text-muted-foreground',
        )}
      >
        {isThinking ? (
          <div className="flex items-center gap-2 py-1" aria-live="polite">
            <span className="sr-only">Thinking…</span>
            <Skeleton className="h-4 w-32" />
          </div>
        ) : (
          <>
            {isUngrounded && (
              <div className="mb-2">
                <Badge variant="muted">Nothing found in your library</Badge>
              </div>
            )}
            {/* User text stays verbatim; only the model's answer is markdown-rendered, since
                markdown is what the model emits and rendering it raw made correct answers look
                broken. renderMarkdown returns React elements, never HTML. */}
            <div>
              {isUser ? message.content : renderMarkdown(message.content)}
              {message.streaming && (
                // A static block caret: live streaming is already visible as the text growing,
                // so the caret itself doesn't need to move.
                <span
                  className="ml-1 inline-block h-4 w-2 bg-current align-text-bottom"
                  aria-hidden="true"
                />
              )}
            </div>
            {!message.streaming && message.grounded !== false && (
              <CitationChips sources={message.sources} />
            )}
          </>
        )}
      </div>
    </div>
  )
}
