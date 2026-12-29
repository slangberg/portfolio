'use client'

import type { ReactNode } from 'react'
import { Sparkles } from 'lucide-react'
import { useStickToBottom } from 'use-stick-to-bottom'

import { Button } from './button'

export type ChatMessageListProps = {
  children?: ReactNode
  /** A question was sent and no text has arrived yet. */
  isWaiting?: boolean
  error?: string
  onRetry?: () => void
  /** Read out by screen readers. Set it to a reply once the reply is complete. */
  announcement?: string
}

/** Scrolls along with new text unless the reader has scrolled up. */
export function ChatMessageList({
  children,
  isWaiting,
  error,
  onRetry,
  announcement,
}: ChatMessageListProps) {
  // From the use-stick-to-bottom library: one ref for the box that scrolls, one for
  // the content inside it that grows.
  const { scrollRef, contentRef } = useStickToBottom()

  return (
    /* The scrolling box is focusable so keyboard users can scroll it. */
    <div ref={scrollRef} tabIndex={0} role="region" aria-label="Conversation" className="min-h-0 flex-1 overflow-y-auto px-4">
      <div ref={contentRef} className="flex flex-col gap-3 py-1">
        {children}
        {/* Placeholder while waiting for the first words. */}
        {isWaiting && (
          <div role="status" className="flex items-center gap-2 text-muted-foreground">
            <Sparkles aria-hidden className="size-4 text-brand motion-safe:animate-pulse" />
            Thinking…
          </div>
        )}
        {error && (
          /* Shaped like a reply, tinted so it isn't mistaken for one. */
          <div
            role="alert"
            className="mr-8 flex flex-col items-start gap-2 self-start rounded-2xl rounded-bl-sm bg-destructive/10 px-3 py-2 text-destructive"
          >
            {error}
            {onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry}>
                Try again
              </Button>
            )}
          </div>
        )}
      </div>
      {/* Invisible on screen. Screen readers read its text whenever it changes. */}
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  )
}
