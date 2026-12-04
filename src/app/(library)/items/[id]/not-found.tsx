import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'

/**
 * Rendered when `page.tsx` calls `notFound()` — no such item, or it belongs to another user
 * (docs/API.md §1.5: the two are indistinguishable on purpose, so this copy doesn't try to guess
 * which one happened). Typeset as a ledger heading with a plain sentence beneath; nothing here is
 * broken, so it gets no icon and no box.
 */
export default function ItemNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="border-b border-rule pb-4 text-2xl font-medium text-foreground md:text-3xl">
        Item not found
      </h1>
      <p className="mt-4 text-sm text-muted-foreground">
        It may have been removed, or the link is wrong.
      </p>
      <Link href="/library" className={buttonVariants({ variant: 'outline', className: 'mt-6' })}>
        Back to library
      </Link>
    </div>
  )
}
