import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Markdown } from './markdown'

const meta = {
  title: 'Components/Markdown',
  component: Markdown,
  args: { allowedLinks: ['https://pinscape.io'], className: 'w-80 text-sm' },
} satisfies Meta<typeof Markdown>

export default meta
type Story = StoryObj<typeof meta>

export const RichContent: Story = {
  args: {
    children:
      '**Pinscape** is a map builder:\n\n- Upload an image\n- Drop pins\n\nSee [pinscape.io](https://pinscape.io) or the [projects page](/projects).',
  },
}

/** Unfinished syntax, as it looks part way through a reply. */
export const Streaming: Story = {
  args: { isStreaming: true, children: 'Sam has worked with **React and Type' },
}

/** Links to other sites become plain text, and images are dropped. */
export const Blocked: Story = {
  args: { children: 'A [link elsewhere](https://example.com) and ![an image](https://example.com/x.png).' },
}
