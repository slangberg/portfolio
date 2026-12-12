export function formatDate(date: string, includeRelative = false) {
  const targetDate = new Date(date.includes('T') ? date : `${date}T00:00:00`)

  const fullDate = targetDate.toLocaleString('en-us', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  if (!includeRelative) return fullDate

  return `${fullDate} (${timeAgo(targetDate, new Date())})`
}

/** Whole years, months or days elapsed, using the largest unit that has passed. */
function timeAgo(from: Date, to: Date) {
  // A month has passed only once the same day of the month comes around again.
  const months =
    (to.getFullYear() - from.getFullYear()) * 12 +
    (to.getMonth() - from.getMonth()) -
    (to.getDate() < from.getDate() ? 1 : 0)
  if (months >= 12) return `${Math.floor(months / 12)}y ago`
  if (months > 0) return `${months}mo ago`

  // Compare calendar days in UTC so daylight saving can't shorten one.
  const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  const days = (day(to) - day(from)) / 86_400_000
  return days > 0 ? `${days}d ago` : 'Today'
}
