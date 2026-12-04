'use client'

import type { ReactNode } from 'react'

import { CatalogueNumber } from '@/components/common/catalogue-number'
import { KindBadge } from '@/components/common/kind-badge'
import { StatusPill } from '@/components/common/status-pill'
import { ExtractionTierWarning } from '@/components/common/extraction-tier-warning'
import { ErrorState } from '@/components/common/error-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlternativesPanel } from '@/components/library/alternatives-panel'
import { formatDate } from '@/components/library/format'
import { GithubRepoTable } from '@/components/library/github-repo-table'
import { NoteEditor } from '@/components/library/note-editor'
import { ReaderView } from '@/components/library/reader-view'
import { RetryButtons } from '@/components/library/retry-buttons'
import { StarToggleButton } from '@/components/library/star-toggle-button'
import { TagTopicEditor } from '@/components/library/tag-topic-editor'
import { useItemDetail } from '@/components/library/use-item-detail'
import type { ItemDetail } from '@/components/library/types'

export interface ItemDetailViewProps {
  itemId: string
  initialItem: ItemDetail
}

/** The tier is shown on every item, `full` included — a missing stamp must never read as "all good" by omission. */
const TIER_STAMP: Record<
  ItemDetail['extraction_tier'],
  { label: string; variant: 'muted' | 'warning' }
> = {
  full: { label: 'Full extraction', variant: 'muted' },
  partial: { label: 'Partial extraction', variant: 'warning' },
  metadata_only: { label: 'Metadata only', variant: 'warning' },
}

/** `https://www.example.com/a` -> `example.com`; null for a URL the browser can't parse. */
function domainOf(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mb-3 text-xs font-medium text-muted-foreground">
      {children}
    </h2>
  )
}

/**
 * Top-level client orchestrator for `/items/:id` (deliverables #6-11). Server Component
 * `page.tsx` fetches the item once and hands it here as `initialItem`; every edit/retry from this
 * point on goes through `useItemDetail`'s two mutations against the real, versioned HTTP API.
 *
 * Layout reads as a catalogue card: a ruled header (number, stamps, title, source), then the
 * summary typeset as the card itself, then ledger sections down the page.
 */
export function ItemDetailView({ itemId, initialItem }: ItemDetailViewProps) {
  const { item, isError, refetch, patch, isPatching, retry, isRetrying, retryingStage } =
    useItemDetail(itemId, initialItem)

  if (isError && !item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <ErrorState
          title="Couldn't load this item"
          description="Something went wrong. Your data is fine — try again."
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          }
        />
      </div>
    )
  }

  // TanStack Query is seeded with initialItem, so this is only reachable for one render before
  // the seed applies — kept for type-safety (queries can, in principle, have no data yet) rather
  // than asserting non-null.
  if (!item) return null

  const isGithub = item.kind === 'github' && item.kind_fields
  const domain = domainOf(item.canonical_url)
  const tierStamp = TIER_STAMP[item.extraction_tier]

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <a
        href="/library"
        className="mb-4 inline-flex h-11 items-center text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        ← Back to library
      </a>

      <header className="border-b border-rule pb-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <CatalogueNumber id={item.id} />
          <KindBadge kind={item.kind} />
          <StatusPill status={item.status} />
          <Badge variant={tierStamp.variant}>
            <span className="sr-only">Extraction: </span>
            {tierStamp.label}
          </Badge>
          {domain && <span className="font-mono text-xs text-muted-foreground">{domain}</span>}
        </div>

        <h1 className="mt-4 text-2xl font-medium text-balance text-foreground md:text-3xl">
          {item.title ?? 'Untitled'}
        </h1>

        <a
          href={item.canonical_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex min-h-11 items-center font-mono text-xs break-all text-muted-foreground underline decoration-border decoration-1 underline-offset-4 outline-none transition-colors hover:text-foreground hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="sr-only">Open source: </span>
          {item.canonical_url}
        </a>

        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground tabular-nums">
          {item.author && <span>{item.author}</span>}
          <span>Saved {formatDate(item.created_at)}</span>
          {item.published_at && <span>Published {formatDate(item.published_at)}</span>}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <StarToggleButton
            starred={item.starred}
            isSaving={isPatching}
            onToggle={() => patch({ starred: !item.starred })}
          />
          <RetryButtons onRetry={retry} isRetrying={isRetrying} retryingStage={retryingStage} />
        </div>
      </header>

      {/* Deliverable #6: the extraction tier prominently when it isn't `full` — with a direct
          Re-extract action right where the warning is, not just buried in the button row above. */}
      <ExtractionTierWarning
        tier={item.extraction_tier}
        variant="detailed"
        className="mt-6"
        action={
          item.extraction_tier !== 'full' ? (
            <Button variant="outline" onClick={() => retry('extract')} disabled={isRetrying}>
              Re-extract now
            </Button>
          ) : undefined
        }
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* The catalogue card: the one rich moment on the page. Ink on paper, nothing else. */}
          <section aria-labelledby="summary-heading" className="border border-rule bg-card p-6">
            <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
              <h2 id="summary-heading" className="font-mono text-xs text-muted-foreground">
                Summary
              </h2>
              <CatalogueNumber id={item.id} />
            </div>
            <div className="pt-6">
              {item.summary_tldr ? (
                <p className="text-lg leading-relaxed text-foreground">{item.summary_tldr}</p>
              ) : (
                <p className="text-sm text-muted-foreground">Not summarized yet.</p>
              )}
              {item.summary_bullets.length > 0 && (
                <ol className="mt-6 divide-y divide-border border-t border-border">
                  {item.summary_bullets.map((bullet, i) => (
                    // Bullets are opaque LLM output with no stable id of their own; index is safe
                    // here because this list is never reordered/filtered independently of the item.
                    <li
                      key={`${item.id}-bullet-${i}`}
                      className="flex items-baseline gap-4 py-2 text-base text-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="w-6 shrink-0 font-mono text-xs text-muted-foreground tabular-nums"
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">{bullet}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>

          {isGithub && item.kind_fields && (
            <section aria-labelledby="repo-heading" className="border-t border-border pt-4">
              <SectionHeading id="repo-heading">Repository</SectionHeading>
              <GithubRepoTable fields={item.kind_fields} />
            </section>
          )}

          {item.content_text && (
            <section aria-labelledby="reader-heading">
              <h2 id="reader-heading" className="sr-only">
                Full content
              </h2>
              <ReaderView title="Read full content" content={item.content_text} />
            </section>
          )}

          <section aria-labelledby="alternatives-heading" className="border-t border-border pt-4">
            <SectionHeading id="alternatives-heading">Alternatives &amp; related</SectionHeading>
            <AlternativesPanel relations={item.relations} />
          </section>
        </div>

        <div className="space-y-8">
          <section aria-labelledby="note-heading" className="border-t border-border pt-4">
            <h2 id="note-heading" className="sr-only">
              Your note
            </h2>
            <NoteEditor note={item.note} isSaving={isPatching} onSave={(note) => patch({ note })} />
          </section>

          <section aria-labelledby="tags-heading" className="border-t border-border pt-4">
            <h2 id="tags-heading" className="sr-only">
              Tags and topic
            </h2>
            <TagTopicEditor
              tags={item.tags}
              topic={item.topic}
              isSaving={isPatching}
              onSaveTags={(tags) => patch({ tags })}
              onSaveTopic={(topic) => patch({ topic })}
            />
          </section>

          {item.failure_reason && (
            <section aria-labelledby="failure-heading" className="border border-rule p-4">
              <h2 id="failure-heading" className="font-mono text-xs text-muted-foreground">
                Failure reason
              </h2>
              <p className="mt-2 text-sm text-foreground">{item.failure_reason}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
