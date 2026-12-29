'use client'

import { Markdown, type MarkdownProps } from './markdown'

export type ChatMessageProps = {
  role: 'user' | 'assistant'
  text: string
  isStreaming?: boolean
} & Pick<MarkdownProps, 'allowedLinks' | 'onNavigate'>

/** One question or answer. Questions are shown as typed, answers as markdown. */
export function ChatMessage({ role, text, isStreaming = false, ...links }: ChatMessageProps) {
  // The visitor's words sit on the right and are never treated as markdown.
  if (role === 'user') {
    // The bot's answers sit on the left. (The `return` above handles the visitor.)
    return (
      <div className="ml-8 self-end rounded-2xl rounded-br-sm bg-primary px-3 py-2 whitespace-pre-wrap break-words text-primary-foreground">
        <span className="sr-only">You asked: </span>
        {text}
      </div>
    )
  }
  return (
    <div className="mr-8 self-start rounded-2xl rounded-bl-sm bg-muted px-3 py-2">
      <Markdown isStreaming={isStreaming} {...links}>
        {text}
      </Markdown>
    </div>
  )
}
