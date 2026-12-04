'use client'

/**
 * The floating preview that follows the pointer during a drag. Deliberately a small, simplified
 * slip (catalogue number + title) rather than a full `ItemCard` clone — the card left behind in
 * its column (see board-card.tsx's `isDragging` dimmed state) already shows the full content, so
 * the ghost's only job is "confirm what's being carried and where the pointer is," not duplicate
 * the card. Positioned a little above the pointer so a finger on a touchscreen doesn't sit
 * directly on top of the thing it's supposed to be able to see.
 */

import { CatalogueNumber } from '@/components/common/catalogue-number'
import { cn } from '@/lib/utils'
import { useDragController } from './drag-controller'
import type { ItemSummary } from './board-types'

export interface DragGhostProps {
  items: readonly ItemSummary[]
}

export function DragGhost({ items }: DragGhostProps) {
  const { dragState } = useDragController()
  if (!dragState) return null

  const item = items.find((i) => i.id === dragState.itemId)
  if (!item) return null

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed z-50 flex max-w-64 -translate-x-1/2 -translate-y-[calc(100%+1rem)]',
        'items-center gap-2 border border-rule bg-card px-3 py-2 text-card-foreground',
      )}
      style={{ left: dragState.currentX, top: dragState.currentY }}
    >
      <CatalogueNumber id={item.id} />
      <span className="truncate text-sm font-medium">{item.title ?? 'Untitled'}</span>
    </div>
  )
}
