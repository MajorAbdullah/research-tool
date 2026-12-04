import { Star } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { CatalogueNumber } from '@/components/common/catalogue-number'
import { KindBadge } from '@/components/common/kind-badge'
import { StatusPill } from '@/components/common/status-pill'
import { TopicChip } from '@/components/common/topic-chip'
import { ExtractionTierWarning } from '@/components/common/extraction-tier-warning'
import { formatDate } from '@/components/library/format'
import type { ItemSummary } from '@/components/common/types'

const MAX_VISIBLE_TAGS = 3

/** "https://www.example.com/a/b" -> "example.com". Falls back to the raw string for a malformed URL. */
function displayDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export interface ItemCardProps {
  item: ItemSummary
  /** When provided, the title becomes a link and the whole card is clickable (stretched-link pattern). */
  href?: string
  className?: string
  /** The board shows status as its own control, so it hides the stamp to avoid saying it twice. */
  hideStatus?: boolean
}

/**
 * The unit of the library grid, board columns, and search results — an index card. Catalogue
 * number and kind stamp across the top, then title, summary, and a ruled footer with the source
 * domain, date and status. Always shows kind, status, and — critically — the extraction tier
 * the moment it's not `full`. That last one is a product requirement, not a nice-to-have: see
 * CLAUDE.md, "Never let extraction failure look like success."
 */
export function ItemCard({ item, href, className, hideStatus = false }: ItemCardProps) {
  const isWorking = item.status === 'queued' || item.status === 'processing'
  const visibleTags = item.tags.slice(0, MAX_VISIBLE_TAGS)
  const overflowCount = item.tags.length - visibleTags.length

  return (
    <article
      className={cn(
        'relative flex flex-col gap-3 border border-border bg-card p-4 text-card-foreground transition-colors',
        href &&
          'hover:border-rule has-[a:focus-visible]:border-rule has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <CatalogueNumber id={item.id} />
        <div className="flex items-center gap-2">
          {item.starred && (
            <span className="inline-flex" title="Starred">
              <Star className="size-4 fill-current" aria-hidden="true" />
              <span className="sr-only">Starred</span>
            </span>
          )}
          <KindBadge kind={item.kind} />
        </div>
      </div>

      <h3 className="line-clamp-2 text-base font-medium text-foreground">
        {href ? (
          // The stretched-link pattern: this <a> is the only interactive
          // descendant an assistive tech user encounters, but its ::after
          // overlay makes the entire <article> clickable for pointer users.
          <a href={href} className="static outline-none after:absolute after:inset-0">
            {item.title ?? 'Untitled'}
          </a>
        ) : (
          (item.title ?? 'Untitled')
        )}
      </h3>

      {isWorking ? (
        <div className="space-y-2" aria-label="Summary is still being generated">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : item.summary_tldr ? (
        <p className="line-clamp-3 text-sm text-muted-foreground">{item.summary_tldr}</p>
      ) : (
        <p className="font-mono text-xs text-muted-foreground">Not summarized yet</p>
      )}

      {(item.topic || visibleTags.length > 0) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {item.topic && <TopicChip label={item.topic.label} color={item.topic.color} />}
          {visibleTags.length > 0 && (
            <p className="font-mono text-xs text-muted-foreground">
              {visibleTags.map((tag) => `#${tag}`).join(' ')}
              {overflowCount > 0 && ` +${overflowCount}`}
            </p>
          )}
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
        <p className="flex min-w-0 flex-1 items-baseline gap-1 font-mono text-xs text-muted-foreground">
          <span className="truncate">{displayDomain(item.canonical_url)}</span>
          <span aria-hidden="true">·</span>
          {/* Local-time rendering: the server's zone can differ from the browser's, so the text may legitimately differ between the two renders. */}
          <time
            dateTime={new Date(item.created_at).toISOString()}
            suppressHydrationWarning
            className="shrink-0 tabular-nums"
          >
            {formatDate(item.created_at)}
          </time>
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <ExtractionTierWarning tier={item.extraction_tier} />
          {!hideStatus && <StatusPill status={item.status} />}
        </div>
      </div>
    </article>
  )
}
