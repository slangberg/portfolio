import axe from 'axe-core'
import { expect } from 'vitest'

/**
 * Runs axe against rendered markup. Contrast and landmark rules are off:
 * jsdom doesn't lay out or load CSS, and components render outside a page.
 */
export async function expectNoA11yViolations(node: Element = document.body) {
  const { violations } = await axe.run(node, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  })
  expect(
    violations.map(
      (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`
    )
  ).toEqual([])
}
