import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import Script from 'next/script'
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'

import '@/app/globals.css'
import { SidebarNav } from '@/components/common/sidebar-nav'
import { BottomNav } from '@/components/common/bottom-nav'
import { RegisterServiceWorker } from '@/components/common/register-service-worker'
import { ThemeToggle } from '@/components/common/theme-toggle'
import { Toaster } from '@/components/ui/toaster'

// Self-hosted at build time by next/font (no runtime request to Google). Plex is not a variable
// font, so the two weights the design allows are listed explicitly.
const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
  display: 'swap',
})
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Sieve',
  description: 'A self-hosted AI research library for people drowning in links.',
  // Site-wide, deliberately. Chrome only offers "Install app" on a page that links a manifest
  // AND has a registered service worker; linking it from just `/capture` (where this started)
  // meant the entry point everyone actually opens — `/`, which redirects to `/library` — was
  // never installable. Installing is the whole point: it's what puts Sieve in Android's share
  // sheet via the manifest's `share_target`.
  manifest: '/manifest.webmanifest',
  // iOS can add Sieve to the home screen and will render it standalone with these. It still
  // won't appear in the iOS share sheet — Apple doesn't implement Web Share Target — which is
  // stated plainly in Settings → Connect your devices rather than left to be discovered.
  appleWebApp: {
    capable: true,
    title: 'Sieve',
    statusBarStyle: 'default',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // The two hex values below must equal globals.css's --background token in
  // each mode — a <meta name="theme-color"> tag can't reference a CSS
  // variable, so this is the one place a literal color value is
  // unavoidable. It only follows the OS media query, not a manual
  // [data-theme] override from ThemeToggle; keeping the browser chrome in
  // sync with a forced override would need client JS to rewrite this meta
  // tag, which isn't worth it for a chrome tint.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f5f2' },
    { media: '(prefers-color-scheme: dark)', color: '#121212' },
  ],
}

// Reads the persisted theme choice and stamps it on <html> before hydration,
// so a returning visitor who forced light/dark never sees a flash of the
// system default first. `strategy="beforeInteractive"` is next/script's
// documented mechanism for exactly this — it runs and blocks hydration, not
// merely "early" — and must live in the root layout. See ThemeToggle and
// globals.css's [data-theme] section for the rest of the mechanism.
const THEME_INIT_SCRIPT = `
try {
  var stored = window.localStorage.getItem('sieve-theme');
  if (stored === 'light' || stored === 'dark') {
    document.documentElement.dataset.theme = stored;
  }
} catch (e) {}
`

/**
 * App shell: a sidebar on desktop, a bottom tab bar on mobile — see
 * SidebarNav/BottomNav for why each is its own small client component while
 * this file stays a server component. Both render from the same NAV_ITEMS
 * list so the two shells can't drift apart.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />

        <RegisterServiceWorker />

        <div className="flex min-h-screen flex-col md:flex-row">
          <div className="hidden md:flex">
            <SidebarNav />
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            {/* Mobile only: on desktop the wordmark and the theme toggle live in the sidebar. */}
            <header className="flex h-12 shrink-0 items-center justify-between border-b border-rule px-4 md:hidden">
              <span className="text-lg font-medium text-foreground">Sieve</span>
              <ThemeToggle />
            </header>

            <main className="min-w-0 flex-1 pb-20 md:pb-0">{children}</main>
          </div>

          <BottomNav />
        </div>

        <Toaster />
      </body>
    </html>
  )
}
