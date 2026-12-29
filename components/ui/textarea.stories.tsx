import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Textarea } from './textarea'

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  args: { 'aria-label': 'Message', placeholder: 'Type a message…', className: 'w-72' },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}
export const Filled: Story = { args: { defaultValue: 'Has Sam built design systems?' } }
export const Disabled: Story = { args: { disabled: true } }
