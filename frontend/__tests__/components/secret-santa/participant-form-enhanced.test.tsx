import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SecretSantaForm } from '@/components/secret-santa/participant-form'
import { checkOptions } from '@/lib/exchange-validation'

describe('Advanced options feedback', () => {
  it('supports keyboard disclosure before entry', async () => {
    const user = userEvent.setup()
    render(<SecretSantaForm onResults={vi.fn()} isLoading={false} setIsLoading={vi.fn()} />)
    const trigger = screen.getByRole('button', { name: /Advanced Options/ })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    trigger.focus()
    await user.keyboard('{Enter}')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/Enter participant emails first/)).toBeVisible()
    await user.keyboard(' ')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('reopens and identifies an incomplete rule even from a different tab', async () => {
    const user = userEvent.setup()
    const setLoading = vi.fn()
    render(<SecretSantaForm onResults={vi.fn()} isLoading={false} setIsLoading={setLoading} />)
    await user.click(screen.getByRole('textbox'))
    await user.paste('a@test.com\nb@test.com\nc@test.com')
    const trigger = screen.getByRole('button', { name: /Advanced Options/ })
    await user.click(trigger)
    await user.click(screen.getByRole('tab', { name: 'Forced Pairs' }))
    await user.click(screen.getByRole('button', { name: /Add new forced/ }))
    await user.click(screen.getByRole('tab', { name: 'Exclusions' }))
    await user.click(trigger)
    expect(trigger).toHaveTextContent('1 forced')
    await user.click(screen.getByRole('button', { name: /Generate Secret/ }))
    expect(setLoading).not.toHaveBeenCalled()
    expect(screen.getByRole('tab', { name: 'Forced Pairs' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Forced pair 1')
    await waitFor(() => expect(screen.getByRole('alert')).toHaveFocus())
    await user.click(screen.getByRole('button', { name: /Remove forced/ }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  const emails = new Set(['a@test.com', 'b@test.com', 'c@test.com'])
  const base = { emailsText: [...emails].join('\n'), sendEmails: true }
  const pair = { id: '1', from: 'a@test.com', to: 'b@test.com' }

  it('rejects stale rules when an address is removed', () => {
    expect(checkOptions({ ...base, exclusions: [pair] }, new Set([pair.from]))?.tab).toBe('exclusions')
  })

  it('rejects conflicting rules, self matches and repeated recipients', () => {
    expect(checkOptions({ ...base, exclusions: [pair], forcedPairings: [pair] }, emails)?.tab).toBe('forced')
    expect(checkOptions({ ...base, exclusions: [{ ...pair, to: pair.from }] }, emails)?.tab).toBe('exclusions')
    expect(checkOptions({ ...base, forcedPairings: [pair, { ...pair, from: 'c@test.com' }] }, emails)?.tab).toBe('forced')
  })

  it('rejects a missing display name', () => {
    expect(checkOptions({ ...base, nameMappings: [{ id: '1', email: pair.from, name: ' ' }] }, emails)?.tab).toBe('names')
  })
})
