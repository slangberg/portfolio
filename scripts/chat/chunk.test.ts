import { describe, expect, it } from 'vitest'

import { chunkDocument } from './chunk'
import type { Document } from '@/lib/chat/types'

const doc = (text: string, format: Document['format'] = 'markdown'): Document => ({
  source: 's',
  title: 'Doc',
  text,
  format,
})

describe('chunkDocument', () => {
  it('splits on headings and titles each chunk with its path', () => {
    const chunks = chunkDocument(doc('# A\n\none\n\n## B\n\ntwo\n\n# C\n\nthree'))

    expect(chunks.map((c) => [c.title, c.text])).toEqual([
      ['Doc › A', 'one'],
      ['Doc › A › B', 'two'],
      ['Doc › C', 'three'],
    ])
  })

  it('does not read # inside a code block as a heading', () => {
    const chunks = chunkDocument(doc('```sh\n# install\n\nnpm i\n```'))

    expect(chunks).toHaveLength(1)
    expect(chunks[0].text).toBe('```sh\n# install\n\nnpm i\n```')
  })

  it('keeps chunks within the limit and drops oversized code', () => {
    const chunks = chunkDocument(doc(`${'word '.repeat(40)}\n\n\`\`\`\n${'x'.repeat(200)}\n\`\`\``), 50)

    expect(chunks.length).toBeGreaterThan(1)
    expect(chunks.every((c) => c.text.length <= 50 && !c.text.includes('x'))).toBe(true)
  })

  it('hard-cuts a long run with no spaces', () => {
    expect(chunkDocument(doc('y'.repeat(120), 'text'), 50).map((c) => c.text.length)).toEqual([50, 50, 20])
  })

  it('removes frontmatter, comments, images and MDX tags', () => {
    const [chunk] = chunkDocument(
      doc('---\ntitle: x\n---\n<!-- hidden -->\n![logo](a.png)\n<Callout>\nKept\n</Callout>', 'mdx')
    )

    expect(chunk.text).toBe('Kept')
  })

  it('changes the hash only when the title or text changes', () => {
    const hash = (text: string) => chunkDocument(doc(text))[0].hash

    expect(hash('same')).toBe(hash('same'))
    expect(hash('same')).not.toBe(hash('different'))
  })
})
