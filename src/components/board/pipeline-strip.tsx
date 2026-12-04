'use client'

/**
 * Read-only indicator for `queued`/`processing`/`failed` items — pipeline-owned states per
 * docs/API.md §3.6 (no outgoing transition through `PATCH .../status` exists for any of them, and
 * the server rejects an attempt with `400 INVALID_STATUS_TRANSITION`). They are deliberately NOT
 * a draggable column (this phase's brief: "they are NOT draggable columns, and the API rejects
 * transitions into them") but CLAUDE.md's UI/UX section is equally explicit that the user must
 * stay informed of system status — so a freshly-captured item that hasn't reached Inbox yet is
 * still visible somewhere, instead of just "missing" from the board.
 *
 * Collapsed by default to a one-line summary; expands to a ledger of compact, non-interactive
 * rows. No status `<select>`/drag handle/checkbox here — none would do anything (the transition
 * list for all three statuses is empty), so none are shown.
 *
 * The strip's one deliberate moment: each item's progress is a line of square mono stamps joined
 * by a 1px rule, like stamps on a ledger line. Only the three states the item model actually
 * carries are shown (queued, processing, arrival in Inbox); the board has no finer-grained stage
 * data, so none is invented.
 */

import { useState } from 'react'
import { ChevronDown, ChevronUp, LoaderCircle } from 'lucide-react'

import { CatalogueNumber } from '@/components/common/catalogue-number'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { KIND_LABELS, STATUS_LABELS, type ItemStatus, type ItemSummary } from './board-types'

export interface PipelineStripProps {
  items: readonly ItemSummary[]
  className?: string
}

type StageState = 'done' | 'current' | 'pending' | 'failed'

const STAGES = ['queued', 'processing', 'inbox'] as const satisfies readonly ItemStatus[]

/** Badge variants already encode the four stamp looks: ruled, accent, quiet, and inked-in. */
const STAGE_VARIANT = {
  done: 'secondary',
  current: 'default',
  pending: 'muted',
  failed: 'destructive',
} as const

/** Spoken state for each stamp, so the line never depends on colour or contrast alone. */
const STAGE_STATE_LABEL: Record<StageState, string> = {
  done: 'done',
  current: 'current',
  pending: 'pending',
  failed: 'failed',
}

/**
 * Where an item sits on the queued -> processing -> Inbox line. A `failed` item is stamped at
 * `processing`: the pipeline only fails once it has picked the item up.
 */
function stageStates(status: ItemStatus): readonly StageState[] {
  switch (status) {
    case 'queued':
      return ['current', 'pending', 'pending']
    case 'processing':
      return ['done', 'current', 'pending']
    case 'failed':
      return ['done', 'failed', 'pending']
    default:
      return ['pending', 'pending', 'pending']
  }
}

/** The 1px rule joining two stamps; inked once the stage before it is complete. */
function Joint({ inked }: { inked: boolean }) {
  return (
    <span aria-hidden="true" className={cn('h-px w-4 shrink-0', inked ? 'bg-rule' : 'bg-border')} />
  )
}

function StageLine({ status }: { status: ItemStatus }) {
  const states = stageStates(status)

  return (
    <ol className="flex items-center" aria-label="Pipeline stages">
      {STAGES.map((stage, index) => {
        const state = states[index] ?? 'pending'
        return (
          <li
            key={stage}
            className="flex items-center"
            aria-current={state === 'current' ? 'step' : undefined}
          >
            {index > 0 && <Joint inked={states[index - 1] === 'done'} />}
            <Badge variant={STAGE_VARIANT[state]}>
              {state === 'current' && stage === 'processing' && (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              )}
              {STATUS_LABELS[stage]}
              <span className="sr-only"> ({STAGE_STATE_LABEL[state]})</span>
            </Badge>
          </li>
        )
      })}
    </ol>
  )
}

export function PipelineStrip({ items, className }: PipelineStripProps) {
  const [expanded, setExpanded] = useState(false)
  if (items.length === 0) return null

  const failedCount = items.filter((item) => item.status === 'failed').length
  const inFlightCount = items.length - failedCount

  return (
    <div className={cn('border border-border bg-card', className)}>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className={cn(
          'flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors',
          'outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring',
        )}
      >
        <span className="flex items-center">
          {inFlightCount > 0 && (
            <Badge variant="default">
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              {inFlightCount} in pipeline
            </Badge>
          )}
          {inFlightCount > 0 && failedCount > 0 && <Joint inked={false} />}
          {failedCount > 0 && <Badge variant="destructive">{failedCount} failed</Badge>}
        </span>
        {expanded ? (
          <ChevronUp className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <ul className="max-h-64 divide-y divide-border overflow-y-auto border-t border-rule">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3">
              <CatalogueNumber id={item.id} />
              <Badge variant="outline">{KIND_LABELS[item.kind]}</Badge>
              <span className="min-w-0 flex-1 basis-40 truncate text-sm text-foreground">
                {item.title ?? 'Untitled'}
              </span>
              <StageLine status={item.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
