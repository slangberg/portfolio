import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ChatMessage } from './chat-message'

const meta = {
  title: 'Components/ChatMessage',
  component: ChatMessage,
  args: { role: 'assistant', text: 'Sam has built design systems with **React**.' },
} satisfies Meta<typeof ChatMessage>

export default meta
type Story = StoryObj<typeof meta>

export const Assistant: Story = {}
export const User: Story = { args: { role: 'user', text: 'Has Sam built design systems?' } }
export const Streaming: Story = { args: { isStreaming: true, text: 'Sam has built **design' } }
