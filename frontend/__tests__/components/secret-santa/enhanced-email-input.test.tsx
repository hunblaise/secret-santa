import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Form, FormField } from '@/components/ui/form'
import { useForm } from 'react-hook-form'
import { EnhancedEmailInput } from '@/components/secret-santa/enhanced-email-input'
import { checkParticipants } from '@/lib/exchange-validation'

function Input({ value = '', onChange = vi.fn() }) {
  const form = useForm({ defaultValues: { emailsText: value } })
  return (
    <Form {...form}>
      <FormField control={form.control} name="emailsText" render={({ field }) => (
        <EnhancedEmailInput value={field.value} onChange={text => { field.onChange(text); onChange(text) }} />
      )} />
    </Form>
  )
}

describe('Participant input', () => {
  it('associates the label and instructions with the textarea', async () => {
    render(<Input />)
    const input = screen.getByRole('textbox', { name: 'Participants' })
    expect(input).toHaveAccessibleDescription(/One email address per line/)
    expect(input).toHaveAttribute('spellcheck', 'false')
    expect(input).toHaveAttribute('inputmode', 'email')
    expect(screen.getByText('0 participants')).toBeVisible()
    await userEvent.click(screen.getByText('Participants'))
    expect(input).toHaveFocus()
  })

  it('updates singular and plural counts as the list changes', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Input onChange={onChange} />)
    const input = screen.getByRole('textbox')
    await user.type(input, 'john@example.com')
    expect(onChange).toHaveBeenLastCalledWith('john@example.com')
    expect(screen.getByText('1 participant')).toBeVisible()
    await user.paste('\njane@example.com')
    expect(screen.getByText('2 participants')).toBeVisible()
    expect(input).toHaveAccessibleDescription(/Add 1 more/)
    await user.paste('\nbob@example.com')
    expect(screen.getByText('3 participants')).toHaveAttribute('data-ready', 'true')
    await user.clear(input)
    expect(screen.getByText('0 participants')).toBeVisible()
  })

  it('counts unique valid addresses and points to bad lines including blanks', () => {
    render(<Input value={'john@example.com\n\ninvalid\njane@example.com\nJohn@example.com'} />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('2 participants')).toBeVisible()
    expect(input).toHaveAccessibleDescription(/format on line 3/)
    expect(input).toHaveAccessibleDescription(/repeated addresses on line 5/)
  })

  it('clears inline errors after a correction', async () => {
    const user = userEvent.setup()
    render(<Input value="john@" />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    await user.type(input, 'example.com')
    expect(input).toHaveAttribute('aria-invalid', 'false')
    expect(screen.queryByText(/format on/)).not.toBeInTheDocument()
  })

  it('caps the number of examples in a long list', () => {
    expect(checkParticipants('a\nb\nc\nd\ne').errors).toEqual(['Check the email format on lines 1, 2, 3 and 2 more.'])
  })

  it('accepts whitespace and Windows line breaks without changing address casing', () => {
    const result = checkParticipants(' Jo@example.com \r\n\r\nme@example.com\r\n you@example.org')
    expect(result.ready).toBe(true)
    expect([...result.emails]).toEqual(['Jo@example.com', 'me@example.com', 'you@example.org'])
  })
})
