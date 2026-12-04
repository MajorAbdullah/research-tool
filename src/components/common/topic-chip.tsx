import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export interface TopicChipProps {
  label: string
  /** CSS color from the Topic record (LLM/user-assigned, arbitrary — not a design-system token). */
  color?: string | null
  className?: string
}

/**
 * A topic label, stamped. The per-topic `color` is genuinely user/LLM-controlled data with no
 * accessibility guarantee, so it's used only as a small decorative dot, never as the text or
 * border color of the stamp itself — the label stays in the system's normal, contrast-checked
 * ink regardless of which arbitrary hue a topic was assigned. That also keeps a card grid with a
 * dozen topics from turning into a wall of random-hued confetti.
 */
export function TopicChip({ label, color, className }: TopicChipProps) {
  return (
    <Badge variant="muted" className={cn('max-w-full min-w-0 gap-2', className)}>
      {color && (
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
      )}
      <span className="truncate">{label}</span>
    </Badge>
  )
}
