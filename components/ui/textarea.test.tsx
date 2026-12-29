import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Textarea } from './textarea'

describe('Textarea', () => {
  it('passes its attributes through', () => {
    render(<Textarea aria-label="Note" maxLength={5} />)

    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveAttribute('maxlength', '5')
  })
})
