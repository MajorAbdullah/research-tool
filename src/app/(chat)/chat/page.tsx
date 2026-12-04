'use client'

/**
 * `/chat` — ask-my-library chat (P13). Laid out as a ledger transcript: one ruled row per turn,
 * speaker in a fixed left column, no bubbles. All chat/SSE logic lives in
 * `./components/use-chat-session` — this page is the layout and the state-to-UI mapping.
 *
 * Every required state lives somewhere on this page: empty (no messages yet, with suggested
 * questions), thinking/streaming (per-message, see ChatMessage), error (with retry), and
 * budget-exhausted (a dedicated banner — search and the rest of Sieve keep working at zero
 * budget, per CLAUDE.md, so this is deliberately a banner alongside the composer, not a page
 * takeover). "Nothing found" is per-message (`ChatMessage`'s `grounded === false` treatment).
 */

import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { ChatMessage } from './components/chat-message'
import { ChatComposer } from './components/chat-composer'
import { ScopeFilter } from './components/scope-filter'
import { useChatSession, type ChatScope } from './components/use-chat-session'

const SUGGESTIONS = [
  'What did I save about attention mechanisms?',
  'What repos do I have for LLM inference?',
  'What did I save about Kubernetes operators?',
]

const ONE_HOUR_MS = 60 * 60 * 1000

function formatResetIn(resetAt: number | null): string {
  if (!resetAt) return 'later today'
  const remainingMs = resetAt - Date.now()
  if (remainingMs <= 0) return 'shortly'
  const hours = Math.ceil(remainingMs / ONE_HOUR_MS)
  return hours <= 1 ? 'in under an hour' : `in about ${hours}h`
}

export default function ChatPage() {
  const { messages, status, errorMessage, budgetResetAt, sendMessage, retry } = useChatSession()
  const [scope, setScope] = useState<ChatScope>({})
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages])

  const busy = status === 'thinking' || status === 'streaming'

  return (
    <main className="mx-auto flex h-[calc(100dvh-3.5rem)] w-full max-w-2xl flex-col px-4">
      <header className="shrink-0 border-b border-rule py-4">
        <h1 className="text-2xl font-medium text-foreground md:text-3xl">Ask your library</h1>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          Answers come only from what you&rsquo;ve saved, with citations back to the source
        </p>
      </header>

      <div className="shrink-0 py-3">
        <ScopeFilter scope={scope} onChange={setScope} disabled={busy} />
      </div>

      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="py-4">
            <p className="text-sm font-medium text-foreground">Nothing asked yet</p>
            <p className="mt-1 max-w-prose text-sm text-muted-foreground">
              Ask about anything you&rsquo;ve saved — Sieve answers only from your own library.
            </p>
            <ul className="mt-6 divide-y divide-border border-y border-border">
              {SUGGESTIONS.map((suggestion) => (
                <li key={suggestion}>
                  <Button
                    variant="ghost"
                    className="h-auto min-h-11 w-full justify-start py-2 text-left font-normal whitespace-normal"
                    onClick={() => void sendMessage(suggestion, scope)}
                  >
                    {suggestion}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {status === 'error' && (
        <div
          role="alert"
          className="mb-3 flex flex-wrap items-center justify-between gap-3 border border-rule p-4"
        >
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-medium text-foreground">That didn&rsquo;t go through</p>
            <p className="text-sm text-muted-foreground">
              {errorMessage ?? 'Something went wrong. Try again.'}
            </p>
          </div>
          <Button variant="outline" onClick={retry}>
            <RotateCcw aria-hidden="true" /> Try again
          </Button>
        </div>
      )}

      {status === 'budget_exhausted' && (
        <div role="status" className="mb-3 border border-rule p-3 text-sm text-foreground">
          Today&rsquo;s free AI budget is spent — chat resumes {formatResetIn(budgetResetAt)}.
          Search and the rest of your library still work.
        </div>
      )}

      <div className="shrink-0 border-t border-rule py-4">
        <ChatComposer disabled={busy} onSend={(text) => void sendMessage(text, scope)} />
      </div>
    </main>
  )
}
