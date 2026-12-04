'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'

interface StatusView {
  id: string
  state: 'previewed' | 'running' | 'paused' | 'completed' | 'failed'
  totalLinks: number
  duplicateCount: number
  byKind: Record<string, number>
  queued: number
  done: number
  failed: number
  etaHuman: string | null
  error: string | null
}

/**
 * Dry-run first, always.
 *
 * Uploading parses and persists a preview but writes nothing to the library; committing is a
 * second, explicit action. That ordering exists because the thing being imported is a pile the
 * user has been accumulating for months — "it imported 3 of 800 links" or "it imported 800
 * duplicates" are both unrecoverable-feeling outcomes, and a preview makes them visible before
 * anything is written.
 */
export function ImportClient() {
  const [status, setStatus] = useState<StatusView | null>(null)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const post = useCallback(
    async (body: FormData | object, isForm: boolean) => {
      setBusy(true)
      try {
        const res = await fetch('/api/v1/import', {
          method: 'POST',
          ...(isForm
            ? { body: body as FormData }
            : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
        })
        const json: unknown = await res.json()
        if (!res.ok) {
          // NOTE: `'error' in json` cannot discriminate these two shapes — StatusView has its
          // own `error: string | null` field, and the API envelope has `error: { message }`.
          // Narrow on the nested object instead.
          const envelope = json as { error?: { message?: string } }
          toast({
            title: 'Import failed',
            description: envelope.error?.message ?? 'Unexpected error.',
            variant: 'destructive',
          })
          return
        }
        setStatus(json as StatusView)
      } finally {
        setBusy(false)
      }
    },
    [toast],
  )

  const upload = useCallback(
    (file: File) => {
      const form = new FormData()
      form.set('file', file)
      form.set('mode', 'dry_run')
      void post(form, true)
    },
    [post],
  )

  // Poll while an import is actively draining. A backlog runs for hours against the daily
  // budget, so the page has to stay informative without being refreshed.
  useEffect(() => {
    if (!status || status.state !== 'running') return
    const id = setInterval(() => {
      void fetch(`/api/v1/import/${status.id}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => j && setStatus(j as StatusView))
    }, 4000)
    return () => clearInterval(id)
  }, [status])

  const kinds = status ? Object.entries(status.byKind).filter(([, n]) => n > 0) : []
  const willImport = status ? status.totalLinks - status.duplicateCount : 0
  // Progress is drawn with scaleX, not width: animating width forces layout on every poll tick.
  const progress = status && status.totalLinks ? Math.min(1, status.done / status.totalLinks) : 0

  return (
    <div className="grid gap-4">
      {!status ? (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            const f = e.dataTransfer.files[0]
            if (f) upload(f)
          }}
          className={`border border-dashed border-rule p-6 transition-colors sm:p-8 ${
            dragging ? 'bg-accent' : 'bg-transparent'
          }`}
        >
          <p className="text-base font-medium text-foreground">Drop your WhatsApp export here</p>
          <p className="mt-1 text-sm text-muted-foreground">
            A <code className="font-mono text-xs">_chat.txt</code> or the whole{' '}
            <code className="font-mono text-xs">.zip</code> — up to 50 MB. Nothing is imported until
            you confirm.
          </p>
          <input
            ref={fileInput}
            type="file"
            accept=".txt,.zip,text/plain,application/zip"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) upload(f)
            }}
          />
          <Button className="mt-6" onClick={() => fileInput.current?.click()} disabled={busy}>
            {busy ? 'Reading…' : 'Choose file'}
          </Button>
        </div>
      ) : (
        <div className="border border-border bg-card">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule p-4">
            <h2 className="text-lg font-medium text-foreground">
              {status.state === 'previewed' ? 'Preview' : `Import ${status.state}`}
            </h2>
            <code className="font-mono text-xs text-muted-foreground">{status.id}</code>
          </div>

          <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
            <div className="bg-card p-4">
              <dt className="text-sm text-muted-foreground">Links found</dt>
              <dd className="mt-1 font-mono text-xl font-medium text-foreground tabular-nums">
                {status.totalLinks}
              </dd>
            </div>
            <div className="bg-card p-4">
              <dt className="text-sm text-muted-foreground">Already saved</dt>
              <dd className="mt-1 font-mono text-xl font-medium text-foreground tabular-nums">
                {status.duplicateCount}
              </dd>
            </div>
            <div className="bg-card p-4">
              <dt className="text-sm text-muted-foreground">Will import</dt>
              <dd className="mt-1 font-mono text-xl font-medium text-foreground tabular-nums">
                {willImport}
              </dd>
            </div>
            <div className="bg-card p-4">
              <dt className="text-sm text-muted-foreground">
                {status.state === 'running' ? 'Remaining' : 'Est. time'}
              </dt>
              <dd className="mt-1 font-mono text-xl font-medium text-foreground tabular-nums">
                {status.etaHuman ?? '—'}
              </dd>
            </div>
          </dl>

          <div className="space-y-4 border-t border-border p-4">
            {kinds.length ? (
              <div className="flex flex-wrap gap-2">
                {kinds.map(([k, n]) => (
                  <Badge key={k} variant="outline" className="tabular-nums">
                    {k} {n}
                  </Badge>
                ))}
              </div>
            ) : null}

            {status.state === 'running' || status.state === 'paused' ? (
              <div>
                <div className="h-2 overflow-hidden bg-muted">
                  <div
                    className="h-full origin-left bg-foreground transition-transform"
                    style={{ transform: `scaleX(${progress})` }}
                  />
                </div>
                <p className="mt-2 font-mono text-xs text-muted-foreground tabular-nums">
                  {status.done} done · {status.queued} queued
                  {status.failed > 0 ? ` · ${status.failed} failed` : ''}
                </p>
              </div>
            ) : null}

            {status.error ? (
              <p className="border border-rule p-3 text-sm text-foreground">{status.error}</p>
            ) : null}

            <div className="flex flex-wrap gap-2">
              {status.state === 'previewed' ? (
                <Button
                  disabled={busy || willImport === 0}
                  onClick={() => void post({ import_id: status.id, action: 'commit' }, false)}
                >
                  Import {willImport} link{willImport === 1 ? '' : 's'}
                </Button>
              ) : null}
              {status.state === 'running' ? (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => void post({ import_id: status.id, action: 'pause' }, false)}
                >
                  Pause
                </Button>
              ) : null}
              {status.state === 'paused' ? (
                <Button
                  disabled={busy}
                  onClick={() => void post({ import_id: status.id, action: 'resume' }, false)}
                >
                  Resume
                </Button>
              ) : null}
              <Button variant="ghost" onClick={() => setStatus(null)}>
                {status.state === 'completed' ? 'Import another' : 'Start over'}
              </Button>
            </div>

            {status.state === 'previewed' && willImport > 0 ? (
              <p className="text-sm text-muted-foreground">
                Links are released gradually to stay inside the daily AI budget, so a large backlog
                drains over hours and picks up again automatically after the reset. You can close
                this page.
              </p>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
