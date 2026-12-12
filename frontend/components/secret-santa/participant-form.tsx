'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Gift, Mail, SlidersHorizontal, ChevronDown, LoaderCircle } from 'lucide-react'
import { secretSantaApi } from '@/lib/api'
import { SecretSantaResponse, FormData } from '@/lib/types'
import { buildSecretSantaRequest } from '@/lib/utils'
import { checkOptions, checkParticipants } from '@/lib/exchange-validation'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from '@/components/ui/form'
import { Switch } from '@/components/ui/switch'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { AdvancedOptions } from './advanced-options'
import { EnhancedEmailInput } from './enhanced-email-input'

interface SecretSantaFormProps {
  onResults: (results: SecretSantaResponse) => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

export function SecretSantaForm({ onResults, isLoading, setIsLoading }: SecretSantaFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [tab, setTab] = useState('exclusions')
  const [problem, setProblem] = useState('')
  const optionsError = useRef<HTMLParagraphElement>(null)
  const form = useForm<FormData>({
    defaultValues: {
      emailsText: '', sendEmails: true, exclusions: [], forcedPairings: [], nameMappings: [],
    },
  })
  const { emailsText = '', exclusions, forcedPairings, nameMappings } = useWatch({ control: form.control })
  const { isSubmitted, isDirty } = form.formState
  const summary = [
    exclusions?.length && `${exclusions.length} exclusion${exclusions.length === 1 ? '' : 's'}`,
    forcedPairings?.length && `${forcedPairings.length} forced`,
    nameMappings?.length && `${nameMappings.length} named`,
  ].filter(Boolean).join(', ')

  useEffect(() => {
    if (!isDirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  const issue = isSubmitted ? checkOptions(form.getValues(), checkParticipants(emailsText).emails) : null

  async function onSubmit(data: FormData) {
    setProblem('')
    const participants = checkParticipants(data.emailsText)
    if (!participants.ready) {
      form.setFocus('emailsText')
      return
    }
    const error = checkOptions(data, participants.emails)
    if (error) {
      setTab(error.tab)
      setShowAdvanced(true)
      requestAnimationFrame(() => optionsError.current?.focus())
      return
    }
    setIsLoading(true)
    try {
      const results = await secretSantaApi.generatePairs(buildSecretSantaRequest(data))
      if (results.pairs.length) onResults(results)
      else setProblem(results.errors.join(' ') || 'No matches found. Check the pairing rules and try again.')
    } catch (error) {
      setProblem(error instanceof Error && error.message.toLowerCase() !== 'network error'
        ? error.message
        : 'Couldn’t reach the generator. Check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form className="letter" onSubmit={event => form.handleSubmit(onSubmit)(event)} aria-busy={isLoading}>
        <fieldset disabled={isLoading}>
          <FormField
            control={form.control}
            name="emailsText"
            render={({ field }) => (
              <EnhancedEmailInput
                ref={field.ref}
                value={field.value}
                onChange={field.onChange}
                submitted={isSubmitted}
                placeholder="john@example.com&#10;jane@example.com&#10;bob@example.com"
              />
            )}
          />
          <FormField
            control={form.control}
            name="sendEmails"
            render={({ field }) => (
              <FormItem className="delivery">
                <FormLabel>
                  <Mail size={21} aria-hidden="true" />
                  Email Delivery
                </FormLabel>
                <FormDescription aria-live="polite">
                  {field.value ? 'Email everyone their match when you draw.' : 'No emails will be sent. Share the pairs yourself.'}
                </FormDescription>
                <FormControl>
                  <Switch name={field.name} checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
          <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
            <CollapsibleTrigger className="options-trigger">
              <SlidersHorizontal size={21} aria-hidden="true" />
              <span>Advanced Options<small>{summary || 'Exclusions, forced pairs, and names'}</small></span>
              <ChevronDown size={20} aria-hidden="true" />
            </CollapsibleTrigger>
            {issue && <p className="problem" tabIndex={-1} ref={optionsError} role="alert">{issue.message}</p>}
            <CollapsibleContent>
              <AdvancedOptions form={form} emailsText={emailsText} tab={tab} onTabChange={setTab} />
            </CollapsibleContent>
          </Collapsible>
        </fieldset>
        {problem && <p className="problem" role="alert">{problem}</p>}
        <button type="submit" className="draw" disabled={isLoading}>
          {isLoading ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> : <Gift size={22} aria-hidden="true" />}
          {isLoading ? 'Generating…' : 'Generate Secret Santa Pairs'}
        </button>
      </form>
    </Form>
  )
}
