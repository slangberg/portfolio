/** Fails when local content changed but the chat index wasn't rebuilt. */
import fs from 'node:fs'
import { describe, expect, it } from 'vitest'

import { chunkDocuments } from '@/scripts/chat/build-index'
import { INDEX_FILE, localDocuments } from '@/scripts/chat/sources'
import type { ChatIndex } from '@/lib/chat/types'

describe.skipIf(!fs.existsSync(INDEX_FILE))('chat index', () => {
  it('matches the local content (run `npm run chat:index`)', () => {
    const index: ChatIndex = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'))
    const remote = (source: string) => source.startsWith('repo:')

    expect(index.chunks.filter((c) => !remote(c.source)).map((c) => c.hash).sort()).toEqual(
      chunkDocuments(localDocuments())
        .map((c) => c.hash)
        .sort()
    )
  })
})
