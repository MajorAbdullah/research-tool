import { Skeleton } from '@/components/ui/skeleton'

/** Loading shape for `/items/:id`, used by that route's `loading.tsx`. Mirrors the real layout's proportions (ruled header, catalogue-card summary, side column) so the page doesn't visibly jump once data arrives. */
export function ItemDetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <Skeleton className="mb-4 h-5 w-32" />

      <div className="border-b border-rule pb-6">
        <div className="flex gap-3">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="mt-4 h-8 w-3/4" />
        <Skeleton className="mt-4 h-4 w-1/2" />
        <div className="mt-6 flex gap-2">
          <Skeleton className="h-11 w-24" />
          <Skeleton className="h-11 w-28" />
          <Skeleton className="h-11 w-28" />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <div className="space-y-4 border border-rule bg-card p-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
          </div>
          <Skeleton className="h-11 w-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    </div>
  )
}
