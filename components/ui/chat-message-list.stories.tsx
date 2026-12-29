import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ChatMessage } from './chat-message'
import { ChatMessageList } from './chat-message-list'

const conversation = (turns: number) =>
  Array.from({ length: turns }, (_, i) => (
    <ChatMessage
      key={i}
      role={i % 2 ? 'assistant' : 'user'}
      text={i % 2 ? 'Yes, at several companies.' : 'Has Sam built design systems?'}
    />
  ))

const meta = {
  title: 'Components/ChatMessageList',
  component: ChatMessageList,
  decorators: [
    (Story) => (
      <div className="flex h-72 w-80 flex-col text-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatMessageList>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}
export const Short: Story = { args: { children: conversation(2) } }
export const Long: Story = { args: { children: conversation(20) } }
export const Waiting: Story = { args: { children: conversation(1), isWaiting: true } }
export const Failed: Story = {
  args: { children: conversation(1), error: 'Something went wrong.', onRetry: () => {} },
}
