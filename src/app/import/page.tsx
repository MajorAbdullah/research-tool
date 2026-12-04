import type { ReactNode } from 'react'

import { requireSessionUserIdOrRedirect } from '@/services/auth-context'

import { ImportClient } from './import-client'

export const metadata = { title: 'Import · Sieve' }
export const dynamic = 'force-dynamic'

/** One ruled row of the export steps: a mono ordinal in a fixed column, then the instruction. */
function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 py-3">
      <span
        className="font-mono text-xs leading-5 text-muted-foreground tabular-nums"
        aria-hidden="true"
      >
        {String(n).padStart(2, '0')}
      </span>
      <span className="text-muted-foreground">{children}</span>
    </li>
  )
}

export default async function ImportPage() {
  await requireSessionUserIdOrRedirect()

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6">
      <header className="border-b border-rule pb-4">
        <h1 className="text-2xl font-medium text-foreground md:text-3xl">Import from WhatsApp</h1>
        <p className="mt-1 max-w-xl font-mono text-xs text-muted-foreground">
          Drain the pile you have been sending to yourself. Each link keeps its{' '}
          <span className="text-foreground">original share date</span>, not today&rsquo;s — the
          point is recovering the history, not flattening it.
        </p>
      </header>

      <section className="py-6">
        <h2 className="text-lg font-medium text-foreground">Getting the export</h2>
        <ol className="mt-4 divide-y divide-border border-y border-border text-sm">
          <Step n={1}>
            Open the chat in WhatsApp (your own &ldquo;message yourself&rdquo; chat works).
          </Step>
          <Step n={2}>
            Menu &rarr; <strong className="font-medium text-foreground">More</strong> &rarr;{' '}
            <strong className="font-medium text-foreground">Export chat</strong>.
          </Step>
          <Step n={3}>
            Choose <strong className="font-medium text-foreground">Without media</strong> — media is
            ignored and only makes the file large.
          </Step>
          <Step n={4}>Drop the resulting file below.</Step>
        </ol>
      </section>

      <ImportClient />
    </div>
  )
}
