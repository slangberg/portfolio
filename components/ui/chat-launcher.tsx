import type { ComponentProps } from 'react'
import { MessageCircle } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from './button'

/** Floating button that opens the chat. */
export function ChatLauncher({
  label,
  className,
  ...props
}: ComponentProps<typeof Button> & { label: string }) {
  // Fixed to the bottom right corner and left out of printed pages. Extra props
  // (onClick, ref, aria-expanded) pass through to the button.
  return (
    <Button
      size="lg"
      className={cn(
        'fixed right-4 bottom-4 z-40 h-11 rounded-full px-4 shadow-lg print:hidden',
        className
      )}
      aria-haspopup="dialog"
      {...props}
    >
      <MessageCircle data-icon="inline-start" />
      {label}
    </Button>
  )
}
