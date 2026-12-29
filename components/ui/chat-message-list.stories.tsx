import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ChatMessageList } from './chat-message-list'

const conversation = (turns: number) =>
  Array.from({ length: turns }, (_, i) => ({
    id: String(i),
    role: i % 2 ? ('assistant' as const) : ('user' as const),
    text: i % 2 ? 'Yes, at **several** companies.' : 'Has Sam built design systems?',
  }))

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
export const Suggestions: Story = {
  args: { suggestions: ['Where does Sam work now?', 'What is Pinscape?'], onSelect: () => {} },
}
export const Short: Story = { args: { messages: conversation(2) } }
export const Long: Story = { args: { messages: conversation(20) } }
export const Streaming: Story = {
  args: {
    isStreaming: true,
    messages: [
      { id: '1', role: 'user', text: 'Has Sam built design systems?' },
      { id: '2', role: 'assistant', text: 'Sam has built **design' },
    ],
  },
}
export const Waiting: Story = { args: { messages: conversation(1), isWaiting: true } }
export const Failed: Story = {
  args: { messages: conversation(1), error: 'Something went wrong.', onRetry: () => {} },
}
