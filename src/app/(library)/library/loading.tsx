import { LoadingGrid } from '@/components/common/loading-grid'
import { Skeleton } from '@/components/ui/skeleton'

/** Next's automatic Suspense fallback while `page.tsx`'s server-side data fetch is in flight. */
export default function LibraryLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="border-b border-rule pb-4">
        <Skeleton className="h-8 w-32" />
      </div>
      <Skeleton className="h-11 w-full" />
      <LoadingGrid count={8} />
    </div>
  )
}
