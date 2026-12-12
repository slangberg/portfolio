import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip'

function Demo() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>Help</TooltipTrigger>
        <TooltipContent>More information</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

describe('Tooltip', () => {
  it('appears on keyboard focus and describes the trigger', async () => {
    render(<Demo />)
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()

    await userEvent.tab()

    expect(await screen.findByRole('tooltip')).toHaveTextContent('More information')
    expect(screen.getByRole('button', { name: 'Help' })).toHaveAccessibleDescription(
      'More information'
    )
  })

  it('closes on Escape', async () => {
    render(<Demo />)
    await userEvent.tab()
    await screen.findByRole('tooltip')

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })
})
