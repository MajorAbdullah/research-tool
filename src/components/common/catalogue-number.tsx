import { cn } from '@/lib/utils'

/**
 * The signature detail of the "archivist's index" direction: every item carries a typewritten
 * accession number, like a card in a library catalogue — `№ 0042`. Use it wherever an item is
 * identified (cards, board, detail page) and nowhere else, so it keeps meaning "this record".
 *
 * Accepts the wire id (`itm_42`) or the bare number. Pads to four digits; longer ids print whole.
 */
export function formatCatalogueNumber(id: string | number): string {
  const digits = typeof id === 'number' ? String(id) : id.replace(/\D/g, '')
  return `№ ${digits.padStart(4, '0')}`
}

export function CatalogueNumber({ id, className }: { id: string | number; className?: string }) {
  return (
    <span
      className={cn(
        'font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums',
        className,
      )}
    >
      {formatCatalogueNumber(id)}
    </span>
  )
}
