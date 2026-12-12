'use client'

import { useId, useMemo, type Ref } from 'react'
import { Users, Check } from 'lucide-react'
import { FormControl, FormItem, FormLabel } from '@/components/ui/form'
import { checkParticipants } from '@/lib/exchange-validation'

interface EnhancedEmailInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  ref?: Ref<HTMLTextAreaElement>
  submitted?: boolean
}

export function EnhancedEmailInput({ value, onChange, ref, placeholder, submitted }: EnhancedEmailInputProps) {
  const { emails, errors, ready } = useMemo(() => checkParticipants(value), [value])
  const instructions = useId()
  const issues = useId()
  const count = emails.size
  const remaining = 3 - count
  const tooFew = submitted && remaining > 0

  return (
    <FormItem className="participants">
      <div className="participant-heading">
        <FormLabel>
          <Users size={23} aria-hidden="true" />
          Participants
        </FormLabel>
        <span className="count" data-ready={ready} aria-live="polite">
          {ready && <Check size={15} aria-hidden="true" />}
          {count} participant{count === 1 ? '' : 's'}
        </span>
      </div>
      <p id={instructions}>
        One email address per line. {remaining > 0 && !tooFew && (
          count ? `Add ${remaining} more.` : 'At least 3 people.'
        )}
      </p>
      <FormControl aria-describedby={`${instructions} ${issues}`} aria-invalid={Boolean(errors.length || tooFew)}>
        <textarea
          ref={ref}
          name="emailsText"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          rows={4}
          value={value}
          onChange={event => onChange(event.target.value)}
        />
      </FormControl>
      <div id={issues} aria-live="polite">
        {errors.map(error => <span className="problem" key={error}>{error}</span>)}
        {tooFew && <span className="problem">Add {remaining} more participant{remaining === 1 ? '' : 's'} to draw names.</span>}
      </div>
    </FormItem>
  )
}
