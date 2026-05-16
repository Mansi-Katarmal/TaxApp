import { useEffect, useState } from 'react'
import { computeTax } from '../../taxEngine.js'

const MESSAGES = [
  'Reading your salary details…',
  'Applying FY 2025-26 tax slabs…',
  'Calculating HRA exemption…',
  'Comparing Old vs New Regime…',
  'Checking Section 87A rebate…',
  'Crunching your deductions…',
  'Almost there…',
]

/**
 * S13_Calculating.jsx — Animated calculation screen, auto-advances to results.
 */
export default function S13_Calculating({ data, setResults, goNext }) {
  const [msgIndex, setMsgIndex] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    // Compute tax immediately
    try {
      const results = computeTax(data)
      setResults(results)
    } catch (e) {
      setResults(null)
    }

    // Cycle messages
    const msgInterval = setInterval(() => {
      setMsgIndex(i => (i + 1) % MESSAGES.length)
    }, 280)

    // Animate progress bar
    const progressInterval = setInterval(() => {
      setProgress(p => Math.min(p + 3, 97))
    }, 50)

    // Auto-advance after 2.2s
    const timeout = setTimeout(() => {
      setProgress(100)
      clearInterval(msgInterval)
      clearInterval(progressInterval)
      setTimeout(goNext, 200)
    }, 2000)

    return () => {
      clearInterval(msgInterval)
      clearInterval(progressInterval)
      clearTimeout(timeout)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col items-center justify-center px-4">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-12">
        <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md">
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
          </svg>
        </div>
        <span className="text-base font-bold text-gray-900 tracking-tight">TaxClarity</span>
      </div>

      {/* Spinner */}
      <div className="relative mb-8">
        <div className="w-20 h-20 rounded-full border-4 border-indigo-100" />
        <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-transparent border-t-indigo-600 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
          </svg>
        </div>
      </div>

      {/* Title */}
      <h1 className="text-2xl font-extrabold text-gray-900 mb-3">Calculating your taxes…</h1>

      {/* Animated message */}
      <p key={msgIndex} className="text-sm text-gray-500 mb-8 h-5 reveal">
        {MESSAGES[msgIndex]}
      </p>

      {/* Progress bar */}
      <div className="w-64 sm:w-80 bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-gray-400 mt-2">{progress}%</p>

      {/* Privacy note */}
      <div className="flex items-center gap-1.5 mt-12 text-xs text-gray-400">
        <svg className="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
        100% Private · All calculations happen in your browser
      </div>
    </div>
  )
}
