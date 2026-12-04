'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/utils'
import { NAV_ITEMS } from '@/components/common/nav-items'
import { ThemeToggle } from '@/components/common/theme-toggle'

/**
 * Desktop primary nav. Client-only because "which link is active" depends on
 * the current path (`usePathname`) — everything else about the app shell
 * (layout.tsx itself) stays a server component; this is the one island that
 * genuinely needs it.
 *
 * Sticky and viewport-tall so the footer (the theme toggle) stays put while a
 * long page scrolls. The active row is marked by a 2px ink rule drawn inside
 * the row (`before:`), so no label shifts when the selection moves.
 */
export function SidebarNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Primary"
      className="sticky top-0 flex h-dvh w-60 shrink-0 flex-col overflow-y-auto border-r border-rule bg-background"
    >
      <div className="border-b border-border px-4 py-5">
        <div className="text-lg font-medium text-foreground">Sieve</div>
        <div className="font-mono text-xs text-muted-foreground">Research index</div>
      </div>

      <div className="flex flex-col gap-0.5 p-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname?.startsWith(`${item.href}/`)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex h-11 items-center gap-2 px-3 text-sm outline-none transition-colors',
                'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                active
                  ? 'bg-muted font-medium text-foreground before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-rule'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground',
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          )
        })}
      </div>

      <div className="mt-auto border-t border-border p-2">
        <ThemeToggle showLabel />
      </div>
    </nav>
  )
}
