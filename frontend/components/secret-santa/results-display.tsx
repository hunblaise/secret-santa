'use client'

import React, { useEffect, useState } from 'react'
import { CheckCircle, AlertCircle, RotateCcw, Download, Copy, ArrowRight, Eye, EyeOff } from 'lucide-react'

import { SecretSantaResponse } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'

// Confetti component for celebration
function Confetti({ delay = 0 }: { delay?: number }) {
  return (
    <div 
      className="absolute animate-confetti text-xl"
      style={{ 
        left: `${(delay * 137.5 + 7) % 100}%`,
        animationDelay: `${delay}s`,
        animationDuration: `${2 + (delay * 0.7) % 1}s`
      }}
    >
      {['🎁', '🎄', '⭐', '❄️', '🎅'][Math.round(delay * 10) % 5]}
    </div>
  )
}

interface ResultsDisplayProps {
  results: SecretSantaResponse
  onReset: () => void
  celebrationDuration?: number
}

export function ResultsDisplay({ results, onReset, celebrationDuration = 4000 }: ResultsDisplayProps) {
  const { toast } = useToast()
  const manual = results.emailStatus === 'DISABLED'
  const hasPairs = results.pairs.length > 0
  const [showCelebration, setShowCelebration] = useState(
    () => hasPairs && results.errors.length === 0 && (manual || results.emailStatus === 'SUCCESS')
  )

  const [visible, setVisible] = useState(manual)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    if (!showCelebration) return
    const timeout = setTimeout(() => setShowCelebration(false), celebrationDuration)
    return () => clearTimeout(timeout)
  }, [showCelebration, celebrationDuration])

  const handleCopyPairs = async () => {
    const pairsText = results.pairs
      .map(pair => `${pair.from} → ${pair.to}`)
      .join('\n')
    
    try {
      await navigator.clipboard.writeText(pairsText)
      toast({
        title: "Copied!",
        description: "Pairs copied to clipboard",
      })
    } catch {
      toast({
        title: "Error",
        description: "Failed to copy pairs",
        variant: "destructive",
      })
    }
  }

  const handleDownloadJSON = () => {
    const dataStr = JSON.stringify(results, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `secret-santa-${new Date().toISOString().split('T')[0]}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  return (
    <section className="letter results">
      {showCelebration && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden" aria-hidden="true" data-testid="celebration-confetti">
          {Array.from({ length: 30 }, (_, i) => <Confetti key={i} delay={i * 0.1} />)}
        </div>
      )}
      <div className={showCelebration ? 'success-celebration' : ''}>
        <h2>
          {hasPairs && (manual || results.emailStatus === 'SUCCESS') ? <CheckCircle aria-hidden="true" className="animate-pulse-success" /> : <AlertCircle aria-hidden="true" />}
          {hasPairs ? `${results.pairs.length} pairs generated` : 'No pairs generated'}
        </h2>
        <p>Generated at {new Date(results.timestamp).toLocaleString()}</p>
        {manual ? <p>No emails were sent. Share each match privately.</p> : (
          <p><span>Email Status:</span> <strong data-status={results.emailStatus}>{results.emailStatus}</strong></p>
        )}
      </div>
      {['FAILED', 'PARTIAL'].includes(results.emailStatus) && hasPairs && (
        <p>Some emails didn’t go through. Check delivery below and share missing matches privately.</p>
      )}
      {results.errors.length > 0 && (
        <div className="problem" role="alert">
          <h3>Issues Found</h3>
          <ul>{results.errors.map((error, index) => <li key={index}>• {error}</li>)}</ul>
        </div>
      )}
      {hasPairs && (
        <>
          <button type="button" className="draw" aria-expanded={visible} aria-controls="matches" onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            {visible ? 'Hide pairs' : 'Reveal all pairs'}
          </button>
          <div id="matches" hidden={!visible}>
            <h3>Secret Santa Assignments</h3>
            <ol>
              {results.pairs.map(({ from, to }, index) => (
                <li key={index}>
                  <span>#{index + 1}</span>
                  <span>{from}</span>
                  <ArrowRight size={17} aria-label="gives to" role="img" />
                  <span>{to}</span>
                </li>
              ))}
            </ol>
          </div>
          {!manual && Object.keys(results.emailResults).length > 0 && (
            <div>
              <h3>Email Delivery Status</h3>
              <ul>
                {Object.entries(results.emailResults).map(([email, status]) => (
                  <li key={email}><span>{email}</span><strong data-status={status}>{status}</strong></li>
                ))}
              </ul>
            </div>
          )}
          <div className="export">
            <button type="button" onClick={handleCopyPairs}><Copy size={17} aria-hidden="true" /> Copy Pairs</button>
            <button type="button" onClick={handleDownloadJSON}><Download size={17} aria-hidden="true" /> Download Results</button>
          </div>
        </>
      )}
      {confirmReset ? (
        <div>
          <p role="alert">Starting over clears this draw. Save a copy first if you need it.</p>
          <div className="export">
            <button type="button" onClick={() => setConfirmReset(false)}>Keep results</button>
            <button type="button" onClick={onReset}>Clear and start over</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => hasPairs ? setConfirmReset(true) : onReset()}>
          <RotateCcw size={17} aria-hidden="true" /> Generate New Pairs
        </button>
      )}
    </section>
  )
}
