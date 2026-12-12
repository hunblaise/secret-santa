import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SecretSantaForm } from '@/components/secret-santa/participant-form'
import { secretSantaApi } from '@/lib/api'

vi.mock('@/lib/api', () => ({ secretSantaApi: { generatePairs: vi.fn() } }))

function setup(isLoading = false) {
  const onResults = vi.fn()
  const setIsLoading = vi.fn()
  render(<SecretSantaForm onResults={onResults} isLoading={isLoading} setIsLoading={setIsLoading} />)
  return {
    onResults, setIsLoading, user: userEvent.setup(),
    input: screen.getByRole('textbox', { name: 'Participants' }),
    submit: screen.getByRole('button', { name: isLoading ? 'Generating…' : 'Generate Secret Santa Pairs' }),
  }
}

describe('SecretSantaForm', () => {
  beforeEach(() => vi.clearAllMocks())

  it('explains the minimum before entry and returns focus to an incomplete list', async () => {
    const { user, input, submit } = setup()
    expect(input).toHaveAccessibleDescription(/At least 3/)
    expect(input).toHaveAttribute('aria-invalid', 'false')
    await user.click(submit)
    expect(input).toHaveFocus()
    expect(input).toHaveAccessibleDescription(/Add 3 more/)
    expect(secretSantaApi.generatePairs).not.toHaveBeenCalled()
  })

  it.each([
    ['one@test.com\ntwo@test.com', /Add 1 more participant/],
    ['a@test.com\nb@test.com\nc@test.com\ninvalid', /format on line 4/],
    ['a@test.com\nb@test.com\nc@test.com\nA@test.com', /repeated addresses on line 4/],
  ])('blocks an incomplete or ambiguous draw for %s', async (value, message) => {
    const { user, input, submit } = setup()
    await user.click(input)
    await user.paste(value)
    await user.click(submit)
    expect(input).toHaveFocus()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription(message)
    expect(secretSantaApi.generatePairs).not.toHaveBeenCalled()
  })

  it('lets the organizer disable email by clicking the label and submit a manual draw', async () => {
    const { user, input, submit, onResults, setIsLoading } = setup()
    const response = { pairs: [{ from: 'a@test.com', to: 'b@test.com' }], errors: [], emailResults: {}, emailStatus: 'DISABLED' as const, timestamp: '' }
    vi.mocked(secretSantaApi.generatePairs).mockResolvedValueOnce(response)
    const toggle = screen.getByRole('switch', { name: 'Email Delivery' })
    expect(toggle).toBeChecked()
    await user.click(screen.getByText('Email Delivery'))
    expect(toggle).not.toBeChecked()
    expect(toggle).toHaveAccessibleDescription(/No emails/)
    await user.click(input)
    await user.paste('a@test.com\nb@test.com\nc@test.com')
    expect(screen.getByText('3 participants')).toBeVisible()
    await user.click(submit)
    expect(secretSantaApi.generatePairs).toHaveBeenCalledWith(expect.objectContaining({ emailSendingEnabled: false }))
    expect(onResults).toHaveBeenCalledWith(response)
    expect(setIsLoading.mock.calls).toEqual([[true], [false]])
  })

  it('keeps the list and shows an inline error when the network fails', async () => {
    const { user, input, submit, onResults } = setup()
    vi.mocked(secretSantaApi.generatePairs).mockRejectedValueOnce(new Error('Network Error'))
    const text = 'a@test.com\nb@test.com\nc@test.com'
    await user.click(input)
    await user.paste(text)
    await user.click(submit)
    expect(await screen.findByRole('alert')).toHaveTextContent(/Check your connection/)
    expect(input).toHaveValue(text)
    expect(onResults).not.toHaveBeenCalled()
  })

  it('locks the form during generation', () => {
    const { input, submit } = setup(true)
    expect(submit).toBeDisabled()
    expect(input).toBeDisabled()
    expect(screen.getByRole('switch')).toBeDisabled()
  })
})
