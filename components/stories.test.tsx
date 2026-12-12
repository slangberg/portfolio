/**
 * Renders every Storybook story and checks it with axe, so each documented
 * variant is covered without repeating it here. New story files are picked up
 * automatically.
 */
import { composeStories } from '@storybook/react'
import { render } from '@testing-library/react'
import type { ComponentType } from 'react'
import { describe, expect, it } from 'vitest'

import { TooltipProvider } from '@/components/ui/tooltip'
import { expectNoA11yViolations } from '@/test/a11y'

type StoryModule = Parameters<typeof composeStories>[0]

const modules = import.meta.glob<StoryModule>('./**/*.stories.tsx', { eager: true })

describe.each(Object.entries(modules))('%s', (_path, module) => {
  const stories = composeStories(module, {
    decorators: [
      (Story) => (
        <TooltipProvider>
          <Story />
        </TooltipProvider>
      ),
    ],
  })

  it.each(Object.entries(stories))('%s renders accessibly', async (_name, story) => {
    const Story = story as ComponentType

    render(<Story />)

    expect(document.body).not.toBeEmptyDOMElement()
    await expectNoA11yViolations()
  })
})
