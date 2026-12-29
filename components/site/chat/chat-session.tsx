'use client'

// Connects the chat UI to the server. The pieces on screen are plain components from
// components/ui driven by props; the conversation state and requests live here.

import { useState, type RefObject } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'

import { siteConfig } from '@/content/site'
import { MAX_HISTORY, MAX_QUESTION_CHARS } from '@/lib/chat/config'
import { ChatInput } from '@/components/ui/chat-input'
import { ChatMessage } from '@/components/ui/chat-message'
import { ChatMessageList } from '@/components/ui/chat-message-list'
import { ChatPanel } from '@/components/ui/chat-panel'
import { ChatSuggestions } from '@/components/ui/chat-suggestions'
import { useSessionCap } from './use-session-cap'

// Used in the title and suggested questions.
const firstName = siteConfig.name.split(' ')[0]

// Shown while the conversation is empty.
const SUGGESTIONS = [
  `Where does ${firstName} work now?`,
  `How long has ${firstName} worked with React?`,
  `Has ${firstName} built design systems?`,
  'What is Pinscape?',
]

/** The only outside links an answer may make clickable. */
const ALLOWED_LINKS = [
  siteConfig.baseUrl,
  siteConfig.links.github,
  siteConfig.links.linkedin,
  `mailto:${siteConfig.email}`,
  'https://pinscape.io',
  'https://www.npmjs.com/package/mui-svgr-generator',
]

// The firewall rule answers 429, so the status is all there is to go on.
const RATE_LIMITED = 'rate_limited'

// A normal fetch, except that a rate limit becomes a recognisable error.
const fetchChat: typeof fetch = async (input, init) => {
  const response = await fetch(input, init)
  if (response.status === 429) throw new Error(RATE_LIMITED)
  return response
}

// The transport is how useChat talks to the server.
const createTransport = () =>
  new DefaultChatTransport({
    api: '/api/chat',
    fetch: fetchChat,
    // The server only reads the latest turns, so don't send the rest.
    prepareSendMessagesRequest: ({ messages }) => ({
      body: { messages: messages.slice(-MAX_HISTORY) },
    }),
  })

/** Holds the conversation. It stays mounted, so closing the panel keeps it. */
export default function ChatSession({
  open,
  onOpenChange,
  returnFocusRef,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  returnFocusRef: RefObject<HTMLButtonElement | null>
}) {
  // useState with a function creates the transport once, not on every render.
  const [transport] = useState(createTransport)
  // useChat (AI SDK) holds the messages, sends new ones and appends the reply as it
  // streams in. `status` goes: ready -> submitted -> streaming -> ready.
  const { messages, sendMessage, regenerate, stop, status, error } = useChat({ transport })
  // The daily question allowance. `take` uses one up.
  const { remaining, take } = useSessionCap()

  const isBusy = status === 'submitted' || status === 'streaming'
  // Flatten each message to plain text, and hide any that are still empty.
  const shown = messages
    .map((m) => ({
      id: m.id,
      role: m.role === 'user' ? ('user' as const) : ('assistant' as const),
      text: m.parts.map((p) => (p.type === 'text' ? p.text : '')).join(''),
    }))
    .filter((m) => m.text)
  const last = shown[shown.length - 1]

  // Ignore a second question while one is in flight, or when none are left.
  const ask = (text: string) => {
    if (!isBusy && take()) sendMessage({ text })
  }

  return (
    <ChatPanel
      open={open}
      onOpenChange={onOpenChange}
      returnFocusRef={returnFocusRef}
      /* Makes the header icon pulse, only while a reply is arriving. */
      streamingText={status === 'streaming' && last?.role === 'assistant' ? last.text : ''}
      title={`Ask about ${firstName}`}
      description={`AI answers about ${siteConfig.name}. Questions are sent to a third-party model. Check important details.`}
      /* The input, pinned below the messages. */
      footer={
        <ChatInput
          onSend={ask}
          onStop={stop}
          isBusy={isBusy}
          maxLength={MAX_QUESTION_CHARS}
          remaining={remaining}
          contactHref={`mailto:${siteConfig.email}`}
        />
      }
    >
      <ChatMessageList
        /* Shows "Thinking…" until the first words arrive. */
        isWaiting={isBusy && last?.role === 'user'}
        error={
          error &&
          (error.message === RATE_LIMITED
            ? 'Too many questions at once. Please wait a few minutes and try again.'
            : 'Something went wrong. Please try again in a moment.')
        }
        /* Asks for the last answer again. */
        onRetry={() => regenerate()}
        /* Screen readers hear the finished answer once, not every fragment. */
        announcement={status === 'ready' && last?.role === 'assistant' ? last.text : ''}
      >
        {/* Starter questions, until something has been asked. */}
        {shown.length === 0 && remaining > 0 && (
          <ChatSuggestions suggestions={SUGGESTIONS} onSelect={ask} />
        )}
        {shown.map((m) => (
          <ChatMessage
            key={m.id}
            role={m.role}
            text={m.text}
            isStreaming={status === 'streaming' && m === last && m.role === 'assistant'}
            allowedLinks={ALLOWED_LINKS}
            /*
              Following a link to a page here closes the panel so the page is
              visible.
            */
            onNavigate={() => onOpenChange(false)}
          />
        ))}
      </ChatMessageList>
    </ChatPanel>
  )
}
