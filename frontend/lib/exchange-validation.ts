import type { FormData } from './types'
import { validateEmail } from './utils'

function describeLines(lines: number[]) {
  const first = lines.slice(0, 3).join(', ')
  return `${lines.length === 1 ? 'line' : 'lines'} ${first}${lines.length > 3 ? ` and ${lines.length - 3} more` : ''}`
}

export function checkParticipants(text: string) {
  const emails = new Set<string>()
  const seen = new Set<string>()
  const invalid: number[] = []
  const duplicates: number[] = []
  text.split('\n').forEach((line, index) => {
    const email = line.trim()
    if (!email) return
    const key = email.toLowerCase()
    if (!validateEmail(email)) invalid.push(index + 1)
    else if (seen.has(key)) duplicates.push(index + 1)
    else {
      seen.add(key)
      emails.add(email)
    }
  })
  const errors = []
  if (invalid.length) errors.push(`Check the email format on ${describeLines(invalid)}.`)
  if (duplicates.length) errors.push(`Remove repeated addresses on ${describeLines(duplicates)}.`)
  return { emails, errors, ready: emails.size >= 3 && !errors.length }
}

export function checkOptions(data: FormData, emails: Set<string>) {
  const excluded = new Set<string>()
  const givers = new Set<string>()
  const receivers = new Set<string>()
  for (const [tab, rules] of [['exclusions', data.exclusions], ['forced', data.forcedPairings]] as const) {
    for (const [i, { from, to }] of (rules ?? []).entries()) {
      const row = tab === 'exclusions' ? `Exclusion ${i + 1}` : `Forced pair ${i + 1}`
      const key = JSON.stringify([from, to])
      if (!emails.has(from) || !emails.has(to) || from === to) {
        return { tab, message: `${row} needs two different people from your list. Update or remove it.` }
      }
      if (excluded.has(key)) return { tab, message: `${row} matches an existing exclusion. Change or remove it.` }
      if (tab === 'exclusions') {
        excluded.add(key)
      } else {
        if (givers.has(from) || receivers.has(to)) {
          return { tab, message: `${row} repeats a giver or recipient. Each can appear only once.` }
        }
        givers.add(from)
        receivers.add(to)
      }
    }
  }
  const named = new Set<string>()
  for (const [i, { email, name }] of (data.nameMappings ?? []).entries()) {
    if (!emails.has(email) || named.has(email) || !name.trim()) {
      return { tab: 'names', message: `Name mapping ${i + 1} needs an unused participant and a display name. Update or remove it.` }
    }
    named.add(email)
  }
}
