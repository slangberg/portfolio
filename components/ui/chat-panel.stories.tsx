import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ChatInput } from './chat-input'
import { ChatMessage } from './chat-message'
import { ChatMessageList } from './chat-message-list'
import { ChatPanel } from './chat-panel'

const meta = {
  title: 'Components/ChatPanel',
  component: ChatPanel,
  args: {
    open: true,
    onOpenChange: () => {},
    title: 'Ask about Sam',
    description: 'AI answers. Check important details.',
    footer: <ChatInput onSend={() => {}} />,
    children: <ChatMessageList />,
  },
  parameters: { docs: { story: { inline: false, iframeHeight: 520 } } },
} satisfies Meta<typeof ChatPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

/** The icon beside the title pulses each time the reply grows. */
export const Streaming: Story = {
  args: { streamingText: 'An app for' },
}

export const WithMessages: Story = {
  args: {
    children: (
      <ChatMessageList>
        <ChatMessage role="user" text="What is Pinscape?" />
        <ChatMessage role="assistant" text="An app for **interactive maps**." />
      </ChatMessageList>
    ),
  },
}
