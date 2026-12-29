// Next.js runs this file in the browser before the app starts. It switches on BotID,
// Vercel's invisible bot check, which adds proof-of-browser headers to matching
// requests. The server side of the check is in app/api/chat/route.ts.

import { initBotId } from 'botid/client/core'

// Every route that calls checkBotId() must be listed, or real visitors are
// treated as bots.
initBotId({ protect: [{ path: '/api/chat', method: 'POST' }] })
