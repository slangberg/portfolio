import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ChatInput } from './chat-input'

const meta = {
  title: 'Components/ChatInput',
  component: ChatInput,
  args: { onSend: () => {}, onStop: () => {}, contactHref: 'mailto:someone@example.com' },
  decorators: [
    (Story) => (
      <div className="w-80 text-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatInput>

export default meta
type Story = StoryObj<typeof meta>

export const Ready: Story = {}
export const Busy: Story = { args: { isBusy: true } }
export const Counting: Story = { args: { remaining: 30 } }
export const FewLeft: Story = { args: { remaining: 3 } }
export const LimitReached: Story = { args: { remaining: 0 } }
