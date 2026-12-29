'use client'

// The chat as it appears on every page (app/layout.tsx renders it): a floating
// button, and the conversation panel behind it.

import dynamic from 'next/dynamic'
import { useRef, useState } from 'react'

import { siteConfig } from '@/content/site'
import { ChatLauncher } from '@/components/ui/chat-launcher'

// The panel and the markdown renderer load only once someone opens the chat.
const ChatSession = dynamic(() => import('./chat-session'), { ssr: false })

// `launcher` lets focus return to the button on close. `open` shows or hides the
// panel. `loaded` turns true on first open and stays true.
export function Chat() {
  const launcher = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)

  return (
    <>
      <ChatLauncher
        ref={launcher}
        label={`Ask about ${siteConfig.name.split(' ')[0]}`}
        aria-expanded={open}
        onClick={() => {
          setLoaded(true)
          setOpen(true)
        }}
      />
      {/* Kept mounted after the first open, so the conversation survives closing. */}
      {loaded && <ChatSession open={open} onOpenChange={setOpen} returnFocusRef={launcher} />}
    </>
  )
}
