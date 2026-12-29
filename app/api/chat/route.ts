// The chat endpoint, the only server code a visitor can reach. It does the Vercel-
// specific parts (bot check, loading the index) and hands everything else to
// lib/chat/handler.ts, which can then be tested and evaluated without Next.js or
// Vercel.

import { checkBotId } from 'botid/server'

// The search index is a committed JSON file made by `npm run chat:index`. Importing
// it bundles it into the function, so there is no database to run.
import index from '@/content/chat/index.json'
import { handleChat } from '@/lib/chat/handler'

// Seconds Vercel lets one reply run before cutting it off.
export const maxDuration = 30

// Rate limiting is a Vercel Firewall rule on this path, not code.
//
// BotID only works on Vercel, and throws in a production build run elsewhere
// (the smoke tests, `next start`), so it is skipped there.
export async function POST(request: Request) {
  // VERCEL is set automatically on Vercel deployments.
  if (process.env.VERCEL && (await checkBotId()).isBot) {
    return Response.json({ error: 'forbidden' }, { status: 403 })
  }
  // From here: validate, search, then stream an answer.
  return handleChat(request, { index })
}
