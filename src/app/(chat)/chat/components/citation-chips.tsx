import type { ChatSourceVM } from './use-chat-session'

/**
 * `/items/:id` — confirmed live against P10's own running dev server (`src/app/(library)/**`,
 * built in a sibling worktree at the same time as this phase): navigating its library/board UI
 * lands on `http://.../items/itm_<n>` for the item detail page. Not a guess — observed directly.
 */
function itemHref(itemId: string): string {
  return `/items/${itemId}`
}

export interface CitationChipsProps {
  sources: ChatSourceVM[]
}

/**
 * The numbered `[1]`/`[2]` reference list under a grounded answer (P13.4) — square outline
 * stamps, each linking to the item detail page. Rendered only when `sources.length > 0`; the caller (ChatMessage) is what
 * decides not to render this at all for an ungrounded ("nothing found") turn.
 */
export function CitationChips({ sources }: CitationChipsProps) {
  if (sources.length === 0) return null

  return (
    <ul className="mt-4 flex flex-wrap gap-2" aria-label="Sources">
      {sources.map((source) => (
        <li key={source.index} className="min-w-0">
          <a
            href={itemHref(source.item_id)}
            className={[
              'inline-flex min-h-11 max-w-full items-center gap-2 border border-border bg-card px-3',
              'text-sm text-foreground no-underline transition-colors',
              'hover:border-rule hover:bg-accent',
              'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none',
            ].join(' ')}
          >
            <span className="shrink-0 font-mono text-xs tabular-nums" aria-hidden="true">
              [{source.index}]
            </span>
            <span className="max-w-40 truncate sm:max-w-56">{source.title ?? 'Untitled'}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
