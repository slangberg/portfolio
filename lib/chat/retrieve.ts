// The "retrieval" half of RAG (retrieval-augmented generation): find the chunks
// closest in meaning to a question, so the model answers from them rather than from
// memory.

import { cosineSimilarity, embed } from 'ai'

import { MIN_SCORE, TOP_K } from './config'
import type { ChatIndex, IndexedChunk } from './types'

// A chunk plus how close it is to the question: 1 is identical in meaning, around 0
// is unrelated.
export type Match = IndexedChunk & { score: number }

// `embedQuery` can be swapped out so tests don't call a real model.
export type RetrieveOptions = {
  topK?: number
  minScore?: number
  embedQuery?: (query: string, model: string) => Promise<number[]>
}

// Turns one piece of text into its embedding through AI Gateway.
const embedWithModel = async (value: string, model: string) =>
  (await embed({ model, value })).embedding

/**
 * A follow-up such as "tell me more about that" finds nothing on its own, so
 * search with the last two questions.
 */
export function searchQuery(questions: string[]) {
  return questions.slice(-2).join('\n')
}

// Scores every chunk against the question and keeps the best. Comparing all of them
// is fast enough for a few hundred chunks.
export function rank(
  queryEmbedding: number[],
  index: ChatIndex,
  { topK = TOP_K, minScore = MIN_SCORE }: Omit<RetrieveOptions, 'embedQuery'> = {}
): Match[] {
  // Score, drop weak matches, sort best first, keep the top few. Cosine similarity
  // compares the direction of two vectors.
  return index.chunks
    .map((chunk) => ({ ...chunk, score: cosineSimilarity(queryEmbedding, chunk.embedding) }))
    .filter((chunk) => chunk.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
}

/** The chunks most relevant to `query`. None means the question is off topic. */
export async function retrieve(
  query: string,
  index: ChatIndex,
  { embedQuery = embedWithModel, ...options }: RetrieveOptions = {}
): Promise<Match[]> {
  // Nothing to search for, so don't pay for an embedding.
  if (!query.trim() || index.chunks.length === 0) return []
  // Embed with the model the index was built with, so the vectors compare.
  return rank(await embedQuery(query, index.model), index, options)
}
