'use client'

// Renders the model's answers. Model output is untrusted (a visitor can try to talk
// it into writing anything), so links, HTML and images are restricted. Streamdown is
// a markdown renderer built for text that is still arriving.

import Link from 'next/link'
import type { ComponentProps } from 'react'
import { defaultRehypePlugins, Streamdown, type Components } from 'streamdown'

import { cn } from '@/lib/utils'

// A path on this site: one leading slash. `//host` and `/\host` would leave it.
const isLocal = (href: string) => /^\/(?![/\\])/.test(href)

/** Whether `href` is a page on this site or falls under one of the prefixes. */
export function isAllowedLink(href: string, allowed: string[]) {
  if (isLocal(href)) return true
  // Anything that isn't a full, valid URL is refused.
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return false
  }
  // Compare the parsed parts rather than the raw text, so a look-alike such as
  // github.com.evil.example doesn't pass.
  return allowed.some((prefix) => {
    const base = new URL(prefix)
    if (url.protocol !== base.protocol || url.host !== base.host) return false
    if (url.protocol === 'mailto:') return url.pathname === base.pathname
    const path = base.pathname.replace(/\/$/, '')
    return url.pathname === path || url.pathname.startsWith(`${path}/`)
  })
}

export type MarkdownProps = {
  children: string
  /** True while the text is still arriving, so half-finished markdown renders cleanly. */
  isStreaming?: boolean
  /** Outside links under these URLs are clickable. Others show as plain text. */
  allowedLinks?: string[]
  /** Called when a link to a page on this site is followed. */
  onNavigate?: () => void
  className?: string
}

/**
 * Markdown from a model, rendered as React elements. Raw HTML and images are
 * dropped, and only allowed links are clickable.
 */
export function Markdown({
  children,
  isStreaming = false,
  allowedLinks = [],
  onNavigate,
  className,
}: MarkdownProps) {
  // Replaces every link in an answer: plain text if not allowed, in-app navigation
  // for this site, a new tab for allowed outside links.
  const link = ({ href = '', children: label }: ComponentProps<'a'>) => {
    const style = 'font-medium underline underline-offset-2'
    if (!isAllowedLink(href, allowedLinks)) return <span>{label}</span>
    if (isLocal(href)) {
      return (
        <Link href={href} className={style} onClick={onNavigate}>
          {label}
        </Link>
      )
    }
    return (
      <a href={href} className={style} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    )
  }

  return (
    <Streamdown
      className={cn('space-y-2 break-words', className)}
      isAnimating={isStreaming}
      controls={false}
      linkSafety={{ enabled: false }}
      // Leaving out the raw-HTML plugin keeps HTML in the text from rendering.
      rehypePlugins={[defaultRehypePlugins.sanitize]}
      // Streamdown's type also wants an index signature for custom tags.
      components={{ a: link, img: () => null } as Components}
    >
      {children}
    </Streamdown>
  )
}
