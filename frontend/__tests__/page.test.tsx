import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Home from '../app/page'

describe('Generator page', () => {
  it('lets visitors skip to the generator and find the labeled form', () => {
    render(<Home />)
    const main = screen.getByRole('main')
    expect(screen.getByRole('link', { name: /skip/i })).toHaveAttribute('href', '#' + main.id)
    expect(within(main).getByRole('heading', { level: 1 })).toHaveTextContent('Secret Santa Generator')
    expect(within(main).getByRole('textbox', { name: 'Participants' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Generate Secret Santa Pairs' })).toBeVisible()
  })

  it('explains delivery and returns focus to the help button on Escape', async () => {
    const user = userEvent.setup()
    render(<Home />)
    const help = screen.getByRole('button', { name: 'How it works' })
    await user.click(help)
    const dialog = screen.getByRole('dialog', { name: 'How it works' })
    expect(within(dialog).getByText(/Include your own/)).toBeVisible()
    expect(within(dialog).getByText(/Turn it off/)).toBeVisible()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(help).toHaveFocus()
  })
})
