import type { ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'

import { cn } from '@/lib/utils'

export interface ErrorStateProps {
  /** Plain-language explanation of what happened — never a stack trace or error code. */
  title?: string
  description?: string
  /** Usually a <Button onClick={retry}>Try again</Button>. */
  action?: ReactNode
  className?: string
}

/**
 * Distinct from EmptyState (same left-aligned shape, different intent): empty means "nothing
 * here yet, here's what to do next"; this means "something went wrong, here's what happened and
 * how to retry." There is no red in this system — the error is a box ruled in ink, with plain
 * words. Kept as its own component rather than an EmptyState variant because the two genuinely
 * differ in weight (hard rule vs dashed rule) and default content.
 */
export function ErrorState({
  title = 'Something went wrong',
  description = "That didn't load. Your data is fine — try again in a moment.",
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'grid grid-cols-[1rem_1fr] items-start gap-x-2 gap-y-3 border border-rule bg-card p-6',
        className,
      )}
    >
      <TriangleAlert className="mt-1 size-4 shrink-0 text-foreground" aria-hidden="true" />
      <div className="space-y-1">
        <p className="text-base font-medium text-foreground">{title}</p>
        <p className="max-w-prose text-sm text-muted-foreground">{description}</p>
      </div>
      {action && <div className="col-start-2">{action}</div>}
    </div>
  )
}
