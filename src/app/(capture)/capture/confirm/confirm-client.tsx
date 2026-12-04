'use client'

/**
 * The quick-capture confirmation screen (plan 8.5): lands here after the PWA share target
 * redirects (`src/app/share/route.ts`), or can be linked to directly after any capture. Shows
 * what was saved, offers "add a note," and auto-dismisses back to the paste box after a couple of
 * seconds — paused while the user is actively writing a note, per the "feels instant on phone"
 * goal without cutting off someone mid-sentence.
 */

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { CatalogueNumber } from '@/components/common/catalogue-number'
import { KindBadge } from '@/components/common/kind-badge'
import { StatusPill } from '@/components/common/status-pill'
import { ExtractionTierWarning } from '@/components/common/extraction-tier-warning'
import type { ItemWire } from '@/services/wire-types'

const AUTO_DISMISS_MS = 2_500

const ERROR_MESSAGES: Record<string, string> = {
  no_url: "We couldn't find a link in what was shared.",
  bad_request: "That share didn't come through correctly.",
  failed: 'Something went wrong saving that link. Try again from the share sheet.',
}

export function ConfirmClient() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const id = searchParams.get('id')
  const duplicate = searchParams.get('duplicate') === 'true'
  const error = searchParams.get('error')

  const [item, setItem] = useState<ItemWire | null>(null)
  const [note, setNote] = useState('')
  const [addingNote, setAddingNote] = useState(false)
  const [noteSaved, setNoteSaved] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    void fetch(`/api/v1/items/${id}`, { headers: { Accept: 'application/json' } })
      .then((response) => (response.ok ? (response.json() as Promise<ItemWire>) : null))
      .then((data) => {
        if (!cancelled) setItem(data)
      })
      .catch(() => {
        // The item almost certainly still saved — capture already returned 202 before this page
        // ever loaded. A failed detail fetch here just means the summary card doesn't render;
        // it must never look like the capture itself failed.
      })
    return () => {
      cancelled = true
    }
  }, [id])

  // Auto-dismiss unless there's an error to read, or the user is actively writing a note.
  useEffect(() => {
    if (error || addingNote) return
    const timer = setTimeout(() => router.push('/capture'), AUTO_DISMISS_MS)
    return () => clearTimeout(timer)
  }, [error, addingNote, router])

  async function saveNote(): Promise<void> {
    if (!id) return
    try {
      await fetch(`/api/v1/items/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note }),
      })
    } finally {
      setNoteSaved(true)
      setAddingNote(false)
    }
  }

  if (error) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4 py-8">
        <header className="border-b border-rule pb-4">
          <h1 className="text-2xl font-medium text-foreground md:text-3xl">Link not saved</h1>
        </header>
        <p role="alert" className="border border-rule p-4 text-sm text-foreground">
          {ERROR_MESSAGES[error] ?? 'Something went wrong.'}
        </p>
        <Button onClick={() => router.push('/capture')}>Go to Capture</Button>
      </main>
    )
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4 py-8">
      <header className="border-b border-rule pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="text-2xl font-medium text-foreground md:text-3xl">
            {duplicate ? 'Already in Sieve' : 'Saved to Sieve'}
          </h1>
          {id && <CatalogueNumber id={id} />}
        </div>
      </header>

      {item && (
        <dl className="divide-y divide-border border-b border-border text-sm">
          <div className="flex min-h-11 items-center justify-between gap-4 py-2">
            <dt className="font-mono text-xs text-muted-foreground">Kind</dt>
            <dd>
              <KindBadge kind={item.kind} />
            </dd>
          </div>
          <div className="flex min-h-11 items-center justify-between gap-4 py-2">
            <dt className="font-mono text-xs text-muted-foreground">Status</dt>
            <dd>
              <StatusPill status={item.status} />
            </dd>
          </div>
          {item.title && (
            <div className="flex min-h-11 items-center justify-between gap-4 py-2">
              <dt className="font-mono text-xs text-muted-foreground">Title</dt>
              <dd className="min-w-0 truncate text-foreground">{item.title}</dd>
            </div>
          )}
        </dl>
      )}

      {item && <ExtractionTierWarning tier={item.extraction_tier} variant="detailed" />}

      {addingNote ? (
        <div className="w-full space-y-2">
          <Textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Add a note…"
            rows={3}
            autoFocus
          />
          <Button onClick={() => void saveNote()} className="w-full">
            Save note
          </Button>
        </div>
      ) : (
        <div className="flex w-full flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={() => setAddingNote(true)} className="flex-1">
            {noteSaved ? 'Edit note' : 'Add a note'}
          </Button>
          <Button onClick={() => router.push('/capture')} className="flex-1">
            Done
          </Button>
        </div>
      )}
    </main>
  )
}
