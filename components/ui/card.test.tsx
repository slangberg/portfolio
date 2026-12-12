import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './card'

describe('Card', () => {
  it('composes its slots', () => {
    render(
      <Card data-testid="card">
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Description</CardDescription>
          <CardAction>Action</CardAction>
        </CardHeader>
        <CardContent>Content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>
    )

    expect(screen.getByTestId('card')).toHaveAttribute('data-size', 'default')
    for (const [text, slot] of [
      ['Title', 'card-title'],
      ['Description', 'card-description'],
      ['Action', 'card-action'],
      ['Content', 'card-content'],
      ['Footer', 'card-footer'],
    ]) {
      expect(screen.getByText(text)).toHaveAttribute('data-slot', slot)
    }
  })

  it('supports a small size and extra classes', () => {
    render(
      <Card size="sm" className="bg-brand/5">
        Small
      </Card>
    )

    expect(screen.getByText('Small')).toHaveAttribute('data-size', 'sm')
    expect(screen.getByText('Small')).toHaveClass('bg-brand/5')
  })
})
