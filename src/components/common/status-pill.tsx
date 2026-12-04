import { LoaderCircle } from 'lucide-react'

import { Badge, type BadgeProps } from '@/components/ui/badge'
import type { ItemStatus } from '@/components/common/types'

/**
 * Nine statuses, five stamp treatments — all ink, no hues (the one accent is reserved for the
 * primary action and the current selection). By what they mean to a researcher deciding what to
 * look at next: pipeline-owned/transient (muted), needs attention (hard-ruled), in the pipeline
 * of research (outline), a real problem (inverted ink). `dropped` stays muted rather than
 * inverted on purpose: dropping something is a valid research outcome, not an error, and
 * conflating the two would make "failed" less noticeable when it matters.
 */
const STATUS_CONFIG: Record<
  ItemStatus,
  { label: string; variant: BadgeProps['variant']; spin?: boolean }
> = {
  queued: { label: 'Queued', variant: 'muted' },
  processing: { label: 'Processing', variant: 'muted', spin: true },
  inbox: { label: 'Inbox', variant: 'secondary' },
  to_test: { label: 'To test', variant: 'outline' },
  testing: { label: 'Testing', variant: 'outline' },
  tested: { label: 'Tested', variant: 'outline' },
  archived: { label: 'Archived', variant: 'muted' },
  dropped: { label: 'Dropped', variant: 'muted' },
  failed: { label: 'Failed', variant: 'destructive' },
}

export interface StatusPillProps {
  status: ItemStatus
  className?: string
}

/** Research status — the second thing the user must be able to tell at a glance. */
export function StatusPill({ status, className }: StatusPillProps) {
  const { label, variant, spin } = STATUS_CONFIG[status]
  return (
    <Badge variant={variant} className={className}>
      {spin && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {label}
    </Badge>
  )
}
