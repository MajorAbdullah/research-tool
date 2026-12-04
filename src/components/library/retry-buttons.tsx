'use client'

import { LoaderCircle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { RetryStage } from '@/components/library/api-client'

export interface RetryButtonsProps {
  onRetry: (stage: RetryStage) => void
  isRetrying: boolean
  retryingStage?: RetryStage
}

const STAGES: { stage: RetryStage; label: string }[] = [
  { stage: 'extract', label: 'Re-extract' },
  { stage: 'enrich', label: 'Re-enrich' },
]

/**
 * Deliverable #11 — "this is how a `metadata_only` item gets upgraded after installing the
 * extension". Both buttons stay enabled regardless of `extraction_tier`/status — re-enriching an
 * already-`full` item to regenerate a stale summary is a legitimate action too, not just a
 * degraded-item recovery path. Plain text buttons; a spinner appears only on the one in flight.
 */
export function RetryButtons({ onRetry, isRetrying, retryingStage }: RetryButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {STAGES.map(({ stage, label }) => (
        <Button
          key={stage}
          type="button"
          variant="outline"
          onClick={() => onRetry(stage)}
          disabled={isRetrying}
        >
          {isRetrying && retryingStage === stage && (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          )}
          {label}
        </Button>
      ))}
    </div>
  )
}
