import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/utils'
import { cva, type VariantPropsOf } from '@/components/ui/variants'

/**
 * Generic display chip — the base that KindBadge/StatusPill/TopicChip in
 * `components/common` style on top of. Badges are informational, not
 * interactive, so the 44x44 touch-target rule doesn't apply to them (that
 * rule governs things you tap, not things you read); if a future phase makes
 * one clickable (e.g. a topic filter), it belongs wrapped in a real
 * `<button>`, not turned into one here.
 */
export const badgeVariants = cva(
  // A "stamp": square, ruled, typewriter mono. The catalogue's label for kind/status/tier.
  'inline-flex items-center gap-1 rounded-none border px-1.5 py-0.5 font-mono text-xs leading-4 w-fit whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'border-primary bg-transparent text-primary',
        secondary: 'border-rule bg-transparent text-foreground',
        outline: 'border-border bg-transparent text-foreground',
        muted: 'border-border bg-transparent text-muted-foreground',
        destructive: 'border-rule bg-foreground text-background',
        warning: 'border-warning bg-transparent text-warning',
        success: 'border-success bg-transparent text-success',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type BadgeVariantProps = VariantPropsOf<typeof badgeVariants>

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, BadgeVariantProps {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />
}
