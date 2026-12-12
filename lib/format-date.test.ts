import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { formatDate } from './format-date'

describe('formatDate', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 15, 12))
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('writes the date out in full', () => {
    expect(formatDate('2026-06-01')).toBe('June 1, 2026')
    expect(formatDate('2026-06-01T09:00:00')).toBe('June 1, 2026')
  })

  it.each([
    ['2026-06-15', 'Today'],
    ['2026-06-12', '3d ago'],
    ['2026-03-15', '3mo ago'],
    ['2024-06-15', '2y ago'],
  ])('says how long ago %s was', (date, relative) => {
    expect(formatDate(date, true)).toContain(`(${relative})`)
  })

  it.each([
    // [today, published, expected]
    ['2026-06-01', '2026-05-31', '1d ago'],
    ['2026-12-12', '2026-11-22', '20d ago'],
    ['2026-01-02', '2025-12-31', '2d ago'],
    ['2026-01-15', '2025-12-15', '1mo ago'],
    ['2026-03-14', '2025-03-15', '11mo ago'],
    ['2026-03-15', '2025-03-15', '1y ago'],
    ['2026-02-28', '2026-01-31', '28d ago'],
  ])('on %s, counts only time that has passed since %s', (today, published, relative) => {
    vi.setSystemTime(new Date(`${today}T12:00:00`))

    expect(formatDate(published, true)).toContain(`(${relative})`)
  })

  it('treats a future date as today', () => {
    expect(formatDate('2026-07-01', true)).toContain('(Today)')
  })
})
