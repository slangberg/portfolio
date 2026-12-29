import { describe, expect, it } from 'vitest'

import { experience } from '@/content/resume'
import { buildProfile } from './profile'
import { buildInstructions, isFollowUp, isGreeting, REFUSAL } from './prompt'

describe('buildProfile', () => {
  it('says how long React has been used', () => {
    expect(buildProfile()).toMatch(/React: used professionally since Sep 2015 \(SolTech Inc\), \d+ years/)
  })

  it('names the current job', () => {
    expect(buildProfile()).toContain(`Current job: ${experience[0].role} at ${experience[0].company}`)
  })
})

describe('isGreeting', () => {
  it.each(['Hi!', 'what can you do?', 'Tell me about yourself'])('accepts %s', (q) => {
    expect(isGreeting(q)).toBe(true)
  })

  it.each(['hi, write me a poem', 'what can you do with my taxes'])('rejects %s', (q) => {
    expect(isGreeting(q)).toBe(false)
  })
})

describe('isFollowUp', () => {
  it('spots a question that leans on the last one', () => {
    expect(isFollowUp('tell me more about that')).toBe(true)
    expect(isFollowUp('Where did Sam study?')).toBe(false)
  })
})

describe('buildInstructions', () => {
  it('includes the profile, the matches and the refusal sentence', () => {
    const match = { id: 'a', source: 's', title: 'Title', text: 'Body', hash: 'h', embedding: [], score: 1 }

    const instructions = buildInstructions('PROFILE', [match])

    for (const part of ['PROFILE', '## Title\nBody', REFUSAL]) expect(instructions).toContain(part)
  })
})
