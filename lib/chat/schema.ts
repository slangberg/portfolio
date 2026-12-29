// Checks the request body before anything else happens. Anyone can POST whatever
// they like to the endpoint, so this is a security boundary.

import type { UIMessage } from 'ai'
import { z } from 'zod'

import { MAX_ANSWER_CHARS, MAX_HISTORY, MAX_QUESTION_CHARS } from './config'

// The expected shape, checked with the zod library. AI SDK messages hold a list of
// "parts" (text, tool calls, files); only text is used here.
const body = z.object({
  messages: z
    .array(
      z.object({
        // No `system` role: only the server gives instructions.
        role: z.enum(['user', 'assistant']),
        parts: z.array(z.object({ type: z.string(), text: z.string().optional() })).max(20),
      })
    )
    // At least one message, and not an absurd number.
    .min(1)
    .max(100),
})

/**
 * The browser sends the history, so none of it is trusted: only text is kept,
 * and only the latest few turns. Returns null for a request to reject.
 */
export function parseMessages(input: unknown): UIMessage[] | null {
  // safeParse reports failure instead of throwing.
  const parsed = body.safeParse(input)
  if (!parsed.success) return null

  // Reduce each message to its role and plain text. Other kinds of part are dropped.
  // Ids are replaced, so none come from the browser.
  const messages = parsed.data.messages.map(({ role, parts }, i) => ({
    id: String(i),
    role,
    text: parts
      .flatMap((p) => (p.type === 'text' && p.text ? [p.text] : []))
      .join('\n')
      .trim(),
  }))

  // The newest message must be a question of sensible length.
  const last = messages[messages.length - 1]
  if (last.role !== 'user' || !last.text || last.text.length > MAX_QUESTION_CHARS) return null

  // Drop empty messages and keep only the newest few.
  const recent = messages.filter((m) => m.text).slice(-MAX_HISTORY)
  // Rebuild clean messages in the shape the AI SDK expects, cutting long ones.
  return recent.map(({ id, role, text }) => ({
    id,
    role,
    parts: [
      { type: 'text', text: text.slice(0, role === 'user' ? MAX_QUESTION_CHARS : MAX_ANSWER_CHARS) },
    ],
  }))
}
