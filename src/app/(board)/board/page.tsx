import type { Metadata } from 'next'

import { BoardPage } from '@/components/board/board-page'

export const metadata: Metadata = {
  title: 'Board · Sieve',
  description: 'What you still owe yourself: Inbox, To Test, Testing, Tested, Archived/Dropped.',
}

export default function Page() {
  return (
    <>
      <header className="border-b border-rule px-4 pt-6 pb-4 sm:px-6">
        <h1 className="text-2xl font-medium text-foreground md:text-3xl">Board</h1>
      </header>
      <BoardPage />
    </>
  )
}
