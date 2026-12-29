import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SESSION_LIMIT, useSessionCap } from './use-session-cap'

beforeEach(() => localStorage.clear())
afterEach(() => vi.useRealTimers())

function takeMany(take: () => boolean, n: number) {
  let last = true
  act(() => {
    for (let i = 0; i < n; i++) last = take()
  })
  return last
}

describe('useSessionCap', () => {
  it('allows 30 questions, then none, across reloads', () => {
    const first = renderHook(() => useSessionCap())
    expect(takeMany(first.result.current.take, SESSION_LIMIT)).toBe(true)
    expect(takeMany(first.result.current.take, 1)).toBe(false)

    const reloaded = renderHook(() => useSessionCap())

    expect(reloaded.result.current.remaining).toBe(0)
  })

  it('resets after 24 hours', () => {
    vi.useFakeTimers()
    const first = renderHook(() => useSessionCap())
    takeMany(first.result.current.take, SESSION_LIMIT)

    vi.advanceTimersByTime(24 * 60 * 60 * 1000)

    expect(takeMany(first.result.current.take, 1)).toBe(true)
    expect(first.result.current.remaining).toBe(SESSION_LIMIT - 1)
  })

  it('counts in memory when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { result } = renderHook(() => useSessionCap())

    takeMany(result.current.take, 2)

    expect(result.current.remaining).toBe(SESSION_LIMIT - 2)
  })
})
