import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Home from '../../app/page'

describe('Christmas theme accessibility', () => {
  it('keeps the illustration decorative and out of the heading name', () => {
    const { container } = render(<Home />)
    expect(container.querySelector('header img')).toHaveAttribute('alt', '')
    expect(screen.getByRole('heading', { name: 'Secret Santa Generator' })).toBeVisible()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('keeps a predictable keyboard path through the page', async () => {
    const user = userEvent.setup()
    render(<Home />)
    for (const role of ['link', 'button', 'textbox', 'switch', 'button', 'button']) {
      await user.tab()
      expect(document.activeElement).toHaveRole(role)
    }
    expect(screen.getByRole('button', { name: /Generate Secret Santa Pairs/ })).toHaveFocus()
  })
})
