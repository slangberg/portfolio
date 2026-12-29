// Splits documents into chunks. A whole README is too broad to match a question well
// and too long to put in a prompt, so it is cut along its headings, and each chunk
// remembers which headings it sat under.

import { createHash } from 'node:crypto'

import { MAX_CHUNK_CHARS } from '@/lib/chat/config'
import type { Chunk, Document } from '@/lib/chat/types'

// The headings above a stretch of text, and its paragraphs or code blocks.
type Section = { headings: string[]; blocks: string[] }

// The ``` or ~~~ line that opens or closes a code block.
const FENCE = /^\s*(```|~~~)/

/** Splits markdown into sections by heading, and sections into blocks. */
function parse(text: string, format: Document['format']): Section[] {
  // `path` is the trail of headings above the current line, `block` the lines of the
  // paragraph being collected, and `fence` is set while inside code.
  const sections: Section[] = [{ headings: [], blocks: [] }]
  const path: { level: number; title: string }[] = []
  let block: string[] = []
  let fence = ''

  // Files the lines collected so far under the current section.
  const endBlock = () => {
    const value = block.join('\n').trim()
    if (value) sections[sections.length - 1].blocks.push(value)
    block = []
  }

  for (let line of text.split('\n')) {
    const marker = FENCE.exec(line)?.[1]
    // Inside code, keep every line as it is until the closing fence.
    if (fence) {
      block.push(line)
      if (marker === fence) {
        fence = ''
        endBlock()
      }
      continue
    }
    if (marker && format !== 'text') {
      endBlock()
      fence = marker
      block.push(line)
      continue
    }

    // Images and JSX tags say nothing on their own; keep the words around them.
    if (format !== 'text') line = line.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    if (format === 'mdx') line = line.replace(/<\/?[A-Z][^>]*>/g, '')

    // A heading starts a new section.
    const heading = format === 'text' ? null : /^(#{1,6})\s+(.*)$/.exec(line)
    if (heading) {
      endBlock()
      const level = heading[1].length
      // Leave any heading at this level or deeper before adding this one.
      while (path.length && path[path.length - 1].level >= level) path.pop()
      path.push({ level, title: heading[2].replace(/[*`]/g, '').trim() })
      sections.push({ headings: path.map((h) => h.title), blocks: [] })
    } else if (line.trim() === '') {
      endBlock()
    } else {
      block.push(line)
    }
  }
  endBlock()
  return sections
}

/** Breaks an oversized paragraph, list or table at line or word boundaries. */
function splitBlock(block: string, max: number): string[] {
  if (block.length <= max) return [block]
  // A code block is never split; a very long one is left out.
  if (FENCE.test(block)) return []

  const parts: string[] = []
  let rest = block
  while (rest.length > max) {
    let cut = rest.lastIndexOf('\n', max)
    if (cut <= 0) cut = rest.lastIndexOf(' ', max)
    if (cut <= 0) cut = max
    parts.push(rest.slice(0, cut).trim())
    rest = rest.slice(cut).trim()
  }
  if (rest) parts.push(rest)
  return parts
}

// A short fingerprint of a chunk. If the text changes so does this, which is how
// `chat:list` spots a stale index.
export function hashChunk(title: string, text: string) {
  return createHash('sha256').update(`${title}\n\n${text}`).digest('hex').slice(0, 16)
}

// The main step: clean the text, split it into sections, then pack each section's
// blocks into chunks of at most `max` characters.
export function chunkDocument(doc: Document, max = MAX_CHUNK_CHARS): Chunk[] {
  // Remove HTML comments and, for markdown, the front matter at the top.
  let text = doc.text.replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '')
  if (doc.format !== 'text') text = text.replace(/^---\n[\s\S]*?\n---\n/, '')

  const chunks: Chunk[] = []
  // Records one finished chunk.
  const add = (title: string, body: string) => {
    chunks.push({
      id: `${doc.source}#${chunks.length}`,
      source: doc.source,
      title,
      ...(doc.url && { url: doc.url }),
      text: body,
      hash: hashChunk(title, body),
    })
  }

  // The title is the trail of headings, which gives a chunk its context.
  for (const section of parse(text, doc.format)) {
    const title = [doc.title, ...section.headings].join(' › ')
    let current = ''
    for (const piece of section.blocks.flatMap((b) => splitBlock(b, max))) {
      // Full: save this chunk and start the next. The 2 is the blank line between
      // blocks.
      if (current && current.length + piece.length + 2 > max) {
        add(title, current)
        current = ''
      }
      current = current ? `${current}\n\n${piece}` : piece
    }
    if (current) add(title, current)
  }
  return chunks
}
