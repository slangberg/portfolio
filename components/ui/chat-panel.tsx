'use client'

import type { ReactNode, RefObject } from 'react'

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './sheet'
import { StreamPulse } from './stream-pulse'

export type ChatPanelProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  /** The reply as it arrives. The icon beside the title pulses as it grows. */
  streamingText?: string
  /** Gets focus back when the panel closes. */
  returnFocusRef?: RefObject<HTMLElement | null>
  /** The message list. */
  children: ReactNode
  /** The input. */
  footer: ReactNode
}

/** A sheet on the right, full width on phones. */
export function ChatPanel({
  open,
  onOpenChange,
  title,
  description,
  streamingText = '',
  returnFocusRef,
  children,
  footer,
}: ChatPanelProps) {
  // Sheet (a dialog that slides in) handles the focus trap, Escape and backdrop.
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="gap-2 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
        // There is no built-in trigger button, so send focus back by hand.
        onCloseAutoFocus={(event) => {
          if (!returnFocusRef?.current) return
          event.preventDefault()
          returnFocusRef.current.focus()
        }}
      >
        {/*
          Top: pulsing icon, title and the AI disclosure. Padding leaves room for
          the close button.
        */}
        <SheetHeader className="pr-12">
          <div className="flex items-center gap-2">
            <StreamPulse text={streamingText} />
            <SheetTitle>{title}</SheetTitle>
          </div>
          <SheetDescription className="text-xs">{description}</SheetDescription>
        </SheetHeader>
        {/* Middle: the scrolling messages. Bottom: the input. */}
        {children}
        <div className="border-t p-4">{footer}</div>
      </SheetContent>
    </Sheet>
  )
}
