// Turns documents into the searchable index. The embedding function is passed in, so
// tests can run this without calling a model.

import { chunkDocument } from './chunk'
import type { ChatIndex, Chunk, Document } from '@/lib/chat/types'

// Takes many texts and returns one embedding for each, in the same order.
export type EmbedTexts = (texts: string[]) => Promise<number[][]>

// Chunks every document and gives each chunk a unique id.
export function chunkDocuments(docs: Document[]): Chunk[] {
  // Several documents can share a source (one per job, say), so number ids here.
  const counts = new Map<string, number>()
  return docs
    .flatMap((doc) => chunkDocument(doc))
    .map((chunk) => {
      const n = counts.get(chunk.source) ?? 0
      counts.set(chunk.source, n + 1)
      return { ...chunk, id: `${chunk.source}#${n}` }
    })
}

/** Embeds every chunk, so nothing is carried over from an earlier run. */
export async function buildIndex(
  chunks: Chunk[],
  { model, embed }: { model: string; embed: EmbedTexts }
): Promise<ChatIndex> {
  // The title is embedded along with the text, so headings count in search. A
  // mismatched count would pair text with the wrong vector.
  const embeddings = await embed(chunks.map((c) => `${c.title}\n\n${c.text}`))
  if (embeddings.length !== chunks.length) {
    throw new Error(`Expected ${chunks.length} embeddings, got ${embeddings.length}`)
  }
  return {
    model,
    chunks: chunks.map((chunk, i) => ({
      ...chunk,
      // Five decimal places keeps the file small with no real loss.
      embedding: embeddings[i].map((n) => Number(n.toFixed(5))),
    })),
  }
}
