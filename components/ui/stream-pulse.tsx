'use client'

import { useEffect, useRef } from 'react'
import { Sparkles } from 'lucide-react'

import { cn } from '@/lib/utils'

/** An icon that pulses each time `text` changes. Decorative. */
export function StreamPulse({ text, className }: { text: string; className?: string }) {
  const icon = useRef<HTMLSpanElement>(null)
  const pulse = useRef<Animation | undefined>(undefined)

  useEffect(() => {
    // Text arrives faster than a pulse lasts, so let each one finish.
    if (!text || pulse.current?.playState === 'running') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    pulse.current = icon.current?.animate?.(
      [
        { transform: 'scale(1)', opacity: 0.6 },
        { transform: 'scale(1.3)', opacity: 1 },
        { transform: 'scale(1)', opacity: 0.6 },
      ],
      { duration: 350, easing: 'ease-out' }
    )
  }, [text])

  return (
    <span ref={icon} aria-hidden className={cn('inline-flex text-brand opacity-60', className)}>
      <Sparkles className="size-4" />
    </span>
  )
}
