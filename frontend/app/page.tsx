'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { CircleHelp, Mail, Shuffle, Users } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { SecretSantaForm } from '@/components/secret-santa/participant-form'
import { ResultsDisplay } from '@/components/secret-santa/results-display'
import { SecretSantaResponse } from '@/lib/types'

const steps = [
  { icon: Users, title: 'Add your group', text: 'Enter at least 3 different email addresses. Include your own if you want to take part.' },
  { icon: Shuffle, title: 'Choose who can draw whom', text: 'Everyone gives and receives one gift. Nobody draws themselves. Use Advanced Options to exclude a match, choose a specific recipient or add display names.' },
  { icon: Mail, title: 'Share the draw', text: 'With Email Delivery on, generating pairs also emails each giver their match. Turn it off to share the results yourself. You can copy or download the pairs after the draw.' },
]

function Help() {
  return (
    <Dialog>
      <DialogTrigger className="exchange-help">
        <CircleHelp size={18} aria-hidden="true" /> How it works
      </DialogTrigger>
      <DialogContent className="exchange-guide">
        <DialogTitle>How it works</DialogTitle>
        <DialogDescription>Organize a gift exchange without creating an account.</DialogDescription>
        <ol>
          {steps.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon size={21} aria-hidden="true" />
              <div><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ol>
      </DialogContent>
    </Dialog>
  )
}

export default function Home() {
  const [results, setResults] = useState<SecretSantaResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  function changeView(next: SecretSantaResponse | null) {
    setResults(next)
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0 })
    })
  }

  return (
    <div className="exchange">
      <a className="skip" href="#exchange">Skip to generator</a>
      <Help />
      <main id="exchange">
        <header className="exchange-title">
          <Image src="/presents.svg" width={200} height={96} preload alt="" />
          <h1 ref={heading} tabIndex={-1}>{results ? 'Your Secret Santa Draw' : 'Secret Santa Generator'}</h1>
          {!results && <p>Draw names, set pairing rules, and send everyone their secret match.</p>}
        </header>
        {results ? (
          <ResultsDisplay results={results} onReset={() => changeView(null)} />
        ) : (
          <SecretSantaForm onResults={changeView} isLoading={isLoading} setIsLoading={setIsLoading} />
        )}
      </main>
    </div>
  )
}
