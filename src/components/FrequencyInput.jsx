import { useState } from 'react'

/**
 * FrequencyInput.jsx — Monthly/Annual toggle input
 * Always stores and calls onChange with the ANNUAL value.
 * Props: { id, label, value, onChange, placeholder, hint, note, required, max, prefix }
 */

function formatINR(val) {
  if (val === '' || val === null || val === undefined || Number(val) === 0) return ''
  return Number(val).toLocaleString('en-IN')
}

export default function FrequencyInput({
  id,
  label,
  value,         // always annual, stored in parent
  onChange,      // always receives annual value
  placeholder = '0',
  hint,
  note,
  required = false,
  max,
  prefix = '₹',
}) {
  const [freq, setFreq] = useState('annual')

  // What to show in the input box
  const annualValue = Number(value) || 0
  const displayValue = freq === 'monthly'
    ? (annualValue > 0 ? Math.round(annualValue / 12) : '')
    : (annualValue > 0 ? annualValue : '')

  const isValid = annualValue > 0

  function handleInput(e) {
    const raw = e.target.value.replace(/[^0-9]/g, '')
    if (raw === '') { onChange(''); return }
    const num = Number(raw)
    const annual = freq === 'monthly' ? num * 12 : num
    const capped = max !== undefined ? Math.min(annual, max) : annual
    onChange(capped)
  }

  function formatDisplay(val) {
    if (val === '' || val === 0) return ''
    return Number(val).toLocaleString('en-IN')
  }

  return (
    <div className="space-y-1.5">
      {/* Top row: label + frequency pill toggle */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>

        {/* Frequency pill toggle */}
        <div className="flex rounded-full border border-gray-200 overflow-hidden bg-gray-50 p-0.5 gap-0.5 shrink-0">
          {['monthly', 'annual'].map(option => (
            <button
              key={option}
              type="button"
              onClick={() => setFreq(option)}
              className={[
                'px-3 py-1 text-xs font-semibold transition-all rounded-full',
                freq === option
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700',
              ].join(' ')}
            >
              {option === 'monthly' ? 'Monthly' : 'Per year'}
            </button>
          ))}
        </div>
      </div>

      {/* Input wrapper */}
      <div className="relative rounded-xl">
        {prefix && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <span className="text-gray-400 text-sm font-medium">{prefix}</span>
          </div>
        )}

        <input
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={formatDisplay(displayValue)}
          onChange={handleInput}
          placeholder={placeholder}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={[
            'block w-full rounded-xl border py-2.5 text-sm text-gray-900',
            'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none',
            'placeholder:text-gray-400',
            prefix ? 'pl-8 pr-9' : 'px-3',
            isValid ? 'border-green-300 bg-green-50/30' : 'border-gray-200',
          ].join(' ')}
        />

        {/* Green checkmark */}
        {isValid && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}
      </div>

      {/* Annual equivalent hint when in monthly mode */}
      {freq === 'monthly' && annualValue > 0 && (
        <p className="text-xs text-indigo-600 font-medium reveal">
          = ₹{annualValue.toLocaleString('en-IN')} per year (auto-calculated)
        </p>
      )}

      {/* Note (amber box) */}
      {note && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2 py-1">
          {note}
        </p>
      )}

      {/* Hint */}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-gray-400">
          {hint}
        </p>
      )}
    </div>
  )
}
