/**
 * Manages what the chatbot knows. See content/chat/README.md.
 *
 *   npm run chat:index
 *   npm run chat:list
 *   npm run chat:search -- "a question"
 */
import fs from 'node:fs'

import { embedMany } from 'ai'

import { buildIndex, chunkDocuments } from './build-index'
import { EMBEDDING_MODEL, MIN_SCORE } from '@/lib/chat/config'
import { retrieve } from '@/lib/chat/retrieve'
import { collectDocuments, INDEX_FILE } from './sources'
import type { ChatIndex } from '@/lib/chat/types'

// The saved index, or undefined if none has been built.
const readIndex = (): ChatIndex | undefined =>
  fs.existsSync(INDEX_FILE) ? JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8')) : undefined

// Fail with a helpful message before calling AI Gateway without a credential.
function requireKey() {
  if (process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN) return
  throw new Error(
    'No AI Gateway credential. Put AI_GATEWAY_API_KEY in .env.local, then run `npm run chat:index`.'
  )
}

// `chat:index`: read every source, embed every chunk and overwrite the index. Commit
// the result, since the deployed site searches that file.
async function updateIndex() {
  const chunks = chunkDocuments(await collectDocuments())
  requireKey()
  const index = await buildIndex(chunks, {
    model: EMBEDDING_MODEL,
    embed: async (values) => {
      const { embeddings } = await embedMany({
        model: EMBEDDING_MODEL,
        values,
        maxParallelCalls: 2, // the free tier has low rate limits
        maxRetries: 5,
      })
      return embeddings
    },
  })
  fs.writeFileSync(INDEX_FILE, JSON.stringify(index) + '\n')
  console.log(`Embedded ${index.chunks.length} chunks.`)
}

// `chat:list`: chunks per source, noting any that changed since the last index.
async function list() {
  const chunks = chunkDocuments(await collectDocuments())
  const indexed = new Set(readIndex()?.chunks.map((c) => c.hash))
  const sources = new Map<string, { total: number; stale: number }>()

  // Count each source's chunks, and those whose fingerprint isn't indexed.
  for (const chunk of chunks) {
    const entry = sources.get(chunk.source) ?? { total: 0, stale: 0 }
    entry.total += 1
    if (!indexed.has(chunk.hash)) entry.stale += 1
    sources.set(chunk.source, entry)
  }
  for (const [source, { total, stale }] of sources) {
    console.log(`${String(total).padStart(4)}  ${source}${stale ? `  (${stale} not indexed)` : ''}`)
  }
  console.log(`${String(chunks.length).padStart(4)}  chunks in total`)
}

// `chat:search`: show what a question would retrieve, for tuning MIN_SCORE.
async function search(args: string[]) {
  const question = args.join(' ')
  if (!question) throw new Error('Usage: chat:search -- "<question>"')
  const index = readIndex()
  if (!index) throw new Error('No index yet. Run `npm run chat:index`.')
  requireKey()

  // Show scores below the threshold too, to help choose it.
  for (const match of await retrieve(question, index, { minScore: -1 })) {
    const mark = match.score >= MIN_SCORE ? '✓' : '✗'
    console.log(`${mark} ${match.score.toFixed(3)}  ${match.title}`)
  }
}

// The command name is the first argument; the rest are passed on to it.
const commands: Record<string, (args: string[]) => Promise<void>> = {
  index: updateIndex,
  list,
  search,
}

const [name, ...args] = process.argv.slice(2)

async function main() {
  const command = commands[name]
  if (!command) throw new Error(`Commands: ${Object.keys(commands).join(', ')}`)
  await command(args)
}

main().catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
