import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ChatSuggestions } from './chat-suggestions'

const meta = {
  title: 'Components/ChatSuggestions',
  component: ChatSuggestions,
  args: {
    suggestions: ['Where does Sam work now?', 'What is Pinscape?'],
    onSelect: () => {},
  },
} satisfies Meta<typeof ChatSuggestions>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
