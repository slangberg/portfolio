import { checkBotId } from 'botid/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { POST } from './route'

vi.mock('botid/server', () => ({ checkBotId: vi.fn() }))

function visitor(isBot: boolean) {
  vi.stubEnv('VERCEL', '1')
  vi.mocked(checkBotId).mockResolvedValue({ isBot } as Awaited<ReturnType<typeof checkBotId>>)
}

const post = () => POST(new Request('http://test/api/chat', { method: 'POST', body: '{}' }))

describe('POST /api/chat', () => {
  beforeEach(() => vi.mocked(checkBotId).mockClear())

  it('turns bots away', async () => {
    visitor(true)

    expect((await post()).status).toBe(403)
  })

  it('skips the check away from Vercel', async () => {
    vi.stubEnv('VERCEL', '')

    expect((await post()).status).toBe(400)
    expect(checkBotId).not.toHaveBeenCalled()
  })

  it('validates a request from a person', async () => {
    visitor(false)

    expect((await post()).status).toBe(400)
  })
})
