import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

export interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  /** Usually a <Button>; the guiding next action per ui-ux-best-practices.md §11. */
  action?: ReactNode
  className?: string
}

/**
 * One flexible component for every "nothing to show" screen — a genuinely empty library, a
 * search with no matches, an empty board column — rather than a separate bespoke component per
 * surface. A left-aligned block: the icon sits in a fixed 16px column beside the title, and the
 * explanation and action line up under the title's text. The dashed rule says "nothing filed
 * here"; ErrorState's solid ink rule says "something broke".
 */
export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-[1rem_1fr] items-start gap-x-2 gap-y-3 border border-dashed border-border p-6',
        className,
      )}
    >
      <Icon className="mt-1 size-4 shrink-0 text-foreground" aria-hidden="true" />
      <div className="space-y-1">
        <p className="text-base font-medium text-foreground">{title}</p>
        {description && <p className="max-w-prose text-sm text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="col-start-2">{action}</div>}
    </div>
  )
}
