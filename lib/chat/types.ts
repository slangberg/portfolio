// The shapes of the data as it moves through indexing:
// Document (a whole source) -> Chunk (a piece of it) -> IndexedChunk (the piece plus
// its embedding) -> ChatIndex (all of them, saved to content/chat/index.json).

/** A document before it is split up. */
export type Document = {
  /** Stable key for the source, e.g. `resume` or `repo:pinscape/README.md`. */
  source: string
  /** Shown to the model so a chunk makes sense on its own. */
  title: string
  /** Where a reader can see the original. Notes have none. */
  url?: string
  text: string
  /** Markdown is split on its headings. Plain text is split on paragraphs. */
  format: 'markdown' | 'mdx' | 'text'
}

// A piece of a document, small enough to put in a prompt.
export type Chunk = {
  id: string
  source: string
  title: string
  url?: string
  text: string
  /** Hash of title and text, to tell when the index is out of date. */
  hash: string
}

// A chunk that can be searched by meaning.
export type IndexedChunk = Chunk & { embedding: number[] }

// The whole index file. `model` records which embedding model made the vectors, so
// questions are embedded the same way.
export type ChatIndex = {
  model: string
  chunks: IndexedChunk[]
}
