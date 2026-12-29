'use client'

import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowUp, Square } from 'lucide-react'

import { Button } from './button'
import { Textarea } from './textarea'

export type ChatInputProps = {
  onSend: (text: string) => void
  onStop?: () => void
  /** A reply is on its way; the send button becomes Stop. */
  isBusy?: boolean
  maxLength?: number
  /** Questions left in this session, shown above the box. */
  remaining?: number
  /** Where to send someone who has used every question. */
  contactHref?: string
}

/** Enter sends and Shift+Enter adds a line. */
export function ChatInput({
  onSend,
  onStop,
  isBusy = false,
  maxLength = 500,
  remaining,
  contactHref,
}: ChatInputProps) {
  // What has been typed so far.
  const [text, setText] = useState('')
  const isUsedUp = remaining === 0

  // Handles both the send button and Enter. Does nothing while a reply is on its
  // way, when no questions are left, or for blank text.
  function send(event?: FormEvent) {
    event?.preventDefault()
    if (isBusy || isUsedUp || !text.trim()) return
    onSend(text.trim())
    setText('')
  }

  // Keyboard shortcut for sending.
  function onKeyDown(event: KeyboardEvent) {
    // isComposing: Enter is also how an input method confirms a word.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) send(event)
  }

  return (
    <form onSubmit={send} className="flex flex-col gap-2">
      {/* Above the box: either the "limit reached" notice or the count. */}
      {isUsedUp ? (
        <p role="status" className="text-muted-foreground">
          You’ve reached the question limit for now.{' '}
          {contactHref && (
            <a href={contactHref} className="font-medium text-foreground underline">
              Send an email instead
            </a>
          )}
        </p>
      ) : (
        remaining !== undefined && (
          /* Announced to screen readers only once it runs low. */
          <p
            role={remaining <= 5 ? 'status' : undefined}
            className="text-xs text-muted-foreground"
          >
            {remaining} {remaining === 1 ? 'question' : 'questions'} left
          </p>
        )
      )}
      <div className="flex items-end gap-2">
        {/* A controlled input: React state holds its value. */}
        <Textarea
          aria-label="Your question"
          placeholder="Ask a question…"
          value={text}
          maxLength={maxLength}
          disabled={isUsedUp}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          className="max-h-32 min-h-10"
        />
        {/* One button in two roles: Stop during a reply, Send otherwise. */}
        {isBusy ? (
          <Button type="button" size="icon-lg" variant="outline" aria-label="Stop" onClick={onStop}>
            <Square />
          </Button>
        ) : (
          <Button type="submit" size="icon-lg" aria-label="Send" disabled={isUsedUp || !text.trim()}>
            <ArrowUp />
          </Button>
        )}
      </div>
    </form>
  )
}
