'use client'

import { useSyncExternalStore } from 'react'

import { formatDate } from '@/lib/format-date'

// The age only needs reading once per visit, so there's nothing to subscribe to.
const subscribe = () => () => {}

/**
 * A post's date with its age, such as "November 22, 2026 (20d ago)". Pages are
 * built ahead of time, so the server HTML has just the date and the browser
 * adds the age from the visitor's clock.
 */
export function PostDate({ date, className }: { date: string; className?: string }) {
  const label = useSyncExternalStore(
    subscribe,
    () => formatDate(date, true),
    () => formatDate(date)
  )

  return (
    <time dateTime={date} className={className}>
      {label}
    </time>
  )
}
