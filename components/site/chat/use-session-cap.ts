'use client'

// A React hook that counts questions in localStorage. It needs no server or
// database, so it costs nothing.

import { useCallback, useRef, useState } from 'react'

// Questions allowed per session. A session lasts one day from when it starts.
export const SESSION_LIMIT = 30
const DAY = 24 * 60 * 60 * 1000
// The localStorage entry.
const KEY = 'chat-session'

// `id` names the session, `count` is questions used, `startedAt` is in milliseconds.
type Session = { id: string; count: number; startedAt: number }

const fresh = (): Session => ({ id: crypto.randomUUID(), count: 0, startedAt: Date.now() })

/** The stored session, or a new one if there is none or it is a day old. */
function load(fallback: Session | null): Session {
  let session = fallback
  try {
    session = JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? fallback
  } catch {
    // Storage is blocked or holds junk; count in memory.
  }
  // Start over if there is no usable count, or a day has passed.
  const valid = typeof session?.count === 'number' && Date.now() - session.startedAt < DAY
  return valid ? session! : fresh()
}

/**
 * Limits how many questions one browser asks a day. Clearing storage resets it,
 * so this is for ordinary visitors; abuse is handled on the server.
 */
export function useSessionCap() {
  // `memory` is the fallback when storage is unavailable. `remaining` is state so
  // the screen updates when it changes.
  const memory = useRef<Session | null>(null)
  const [remaining, setRemaining] = useState(() => SESSION_LIMIT - load(null).count)

  /** Uses one question. False when none are left. */
  const take = useCallback(() => {
    // Read again each time, so other tabs count too.
    const session = load(memory.current)
    const allowed = session.count < SESSION_LIMIT
    // Count it, save it, and refresh what's on screen.
    if (allowed) session.count += 1
    memory.current = session
    try {
      localStorage.setItem(KEY, JSON.stringify(session))
    } catch {
      // Kept in memory.
    }
    setRemaining(Math.max(0, SESSION_LIMIT - session.count))
    return allowed
  }, [])

  return { remaining: Math.max(0, remaining), take }
}
