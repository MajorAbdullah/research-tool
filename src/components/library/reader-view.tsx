'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export interface ReaderViewProps {
  title: string
  content: string
}

/**
 * Deliverable #9 — collapsible reader for `content_text`/transcript. Collapsed by default at a
 * fixed max-height, cut off flat with a "Show more" row beneath (long transcripts routinely run to
 * thousands of words — plan §10.2.4's "long transcripts don't break layout" is exactly this: never
 * let raw text push the rest of the page down by default). `whitespace-pre-wrap` preserves a
 * transcript's own line breaks without ever needing horizontal scroll — text wraps, it never
 * truncates a line instead.
 */
export function ReaderView({ title, content }: ReaderViewProps) {
  const [expanded, setExpanded] = useState(false)
  const toggle = () => setExpanded((value) => !value)

  return (
    <div>
      <Button
        variant="outline"
        onClick={toggle}
        aria-expanded={expanded}
        className="w-full justify-between px-4"
      >
        {title}
        {expanded ? (
          <ChevronUp aria-hidden="true" className="size-4" />
        ) : (
          <ChevronDown aria-hidden="true" className="size-4" />
        )}
      </Button>
      <div className="border border-t-0 border-rule bg-card">
        <div
          className={cn(
            'overflow-hidden px-4 py-4 text-sm leading-relaxed whitespace-pre-wrap text-foreground',
            expanded ? 'max-h-none' : 'max-h-64',
          )}
        >
          {content}
        </div>
        <div className="border-t border-border">
          <Button
            variant="ghost"
            onClick={toggle}
            aria-expanded={expanded}
            className="w-full justify-start px-4 text-muted-foreground"
          >
            {expanded ? 'Show less' : 'Show more'}
          </Button>
        </div>
      </div>
    </div>
  )
}
