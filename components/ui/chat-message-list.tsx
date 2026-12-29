'use client'

import { Sparkles } from 'lucide-react'
import { useStickToBottom } from 'use-stick-to-bottom'

import { Button } from './button'
import { Markdown, type MarkdownProps } from './markdown'

export type ChatMessageListProps = {
  /** The conversation so far. Questions are shown as typed, answers as markdown. */
  messages?: { id: string; role: 'user' | 'assistant'; text: string }[]
  /** Starter questions, offered while there are no messages. */
  suggestions?: string[]
  onSelect?: (question: string) => void
  /** The last answer is still arriving. */
  isStreaming?: boolean
  /** A question was sent and no text has arrived yet. */
  isWaiting?: boolean
  error?: string
  onRetry?: () => void
  /** Read out by screen readers. Set it to a reply once the reply is complete. */
  announcement?: string
} & Pick<MarkdownProps, 'allowedLinks' | 'onNavigate'>

/** Scrolls along with new text unless the reader has scrolled up. */
export function ChatMessageList({
  messages = [],
  suggestions = [],
  onSelect,
  isStreaming = false,
  allowedLinks,
  onNavigate,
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
        {/* One button per starter question; choosing one sends it. */}
        {messages.length === 0 && suggestions.length > 0 && (
          <ul className="flex flex-col items-start gap-2">
            {suggestions.map((question) => (
              <li key={question}>
                <Button
                  variant="outline"
                  className="h-auto py-1.5 text-left whitespace-normal"
                  onClick={() => onSelect?.(question)}
                >
                  {question}
                </Button>
              </li>
            ))}
          </ul>
        )}
        {messages.map((message, i) =>
          message.role === 'user' ? (
            /* The visitor's words sit on the right and are never treated as markdown. */
            <div
              key={message.id}
              className="ml-8 self-end rounded-2xl rounded-br-sm bg-primary px-3 py-2 whitespace-pre-wrap break-words text-primary-foreground"
            >
              <span className="sr-only">You asked: </span>
              {message.text}
            </div>
          ) : (
            /* The bot's answers sit on the left. */
            <div key={message.id} className="mr-8 self-start rounded-2xl rounded-bl-sm bg-muted px-3 py-2">
              <Markdown
                isStreaming={isStreaming && i === messages.length - 1}
                allowedLinks={allowedLinks}
                onNavigate={onNavigate}
              >
                {message.text}
              </Markdown>
            </div>
          )
        )}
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
