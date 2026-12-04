import { Skeleton } from '@/components/ui/skeleton'

/** The shape of an ItemCard, in Skeleton blocks — header row, title, summary, footer rule. */
export function ItemCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-5 w-14" />
      </div>
      <Skeleton className="h-5 w-4/5" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-14" />
      </div>
    </div>
  )
}

export interface LoadingGridProps {
  count?: number
  className?: string
}

/**
 * The grid-shaped loading state for the library/search views. Built entirely from Skeleton, so
 * the app's one signature motion moment (the shimmer — see globals.css) shows up here
 * automatically rather than this component inventing its own loading treatment.
 */
export function LoadingGrid({ count = 6 }: LoadingGridProps) {
  return (
    <div
      role="status"
      aria-label="Loading items"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: count }, (_, i) => (
        <ItemCardSkeleton key={i} />
      ))}
    </div>
  )
}
