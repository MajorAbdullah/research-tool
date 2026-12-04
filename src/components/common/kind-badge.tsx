import { Badge } from '@/components/ui/badge'
import type { ItemKind } from '@/components/common/types'

const KIND_LABELS: Record<ItemKind, string> = {
  github: 'Repo',
  video: 'Video',
  article: 'Article',
  social: 'Social',
  pdf: 'PDF',
  audio: 'Audio',
  other: 'Link',
}

export interface KindBadgeProps {
  kind: ItemKind
  className?: string
}

/**
 * What kind of thing is this — one of the three things the user must be able to tell at a glance
 * (see the project brief). A square mono stamp with the kind's name: the word carries the
 * meaning, so seven kinds stay seven plain labels instead of seven icons and hues competing in a
 * dense grid.
 */
export function KindBadge({ kind, className }: KindBadgeProps) {
  return (
    <Badge variant="outline" className={className}>
      {KIND_LABELS[kind]}
    </Badge>
  )
}
