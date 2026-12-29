import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useEffect, useState } from 'react'

import { StreamPulse } from './stream-pulse'

const meta = {
  title: 'Components/StreamPulse',
  component: StreamPulse,
  args: { text: '' },
} satisfies Meta<typeof StreamPulse>

export default meta
type Story = StoryObj<typeof meta>

export const Idle: Story = {}

function Simulated() {
  const [text, setText] = useState('.')
  useEffect(() => {
    const timer = setInterval(() => setText((t) => `${t}.`), 500)
    return () => clearInterval(timer)
  }, [])
  return <StreamPulse text={text} />
}

export const SimulatedStream: Story = { render: () => <Simulated /> }
