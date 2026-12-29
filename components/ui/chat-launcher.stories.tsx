import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ChatLauncher } from './chat-launcher'

const meta = {
  title: 'Components/ChatLauncher',
  component: ChatLauncher,
  args: { label: 'Ask about Sam', className: 'static' },
} satisfies Meta<typeof ChatLauncher>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
