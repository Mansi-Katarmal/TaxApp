import { useState, useRef } from 'react'
import StepWrapper from '../StepWrapper.jsx'
import NumberInput from '../NumberInput.jsx'
import CommonQuestions from '../CommonQuestions.jsx'

// ─── Constants ────────────────────────────────────────────────────────────────

const FREQ_DEFAULTS = {
  epf: 'monthly', elss: 'monthly', homeLoanPrincipal: 'monthly',
  ppf: 'annual', lic: 'annual',
}

const INVESTMENT_ITEMS = [
  { key: 'epf',              label: 'EPF — money deducted from my salary every month', emoji: '💼', tag: '80C', description: 'Employee Provident Fund. Your employer deducts ~12% of your basic pay every month. Check your payslip under Deductions.' },
  { key: 'lic',              label: 'LIC or other life insurance premiums',             emoji: '🛡️', tag: '80C', description: 'Premiums you personally pay for a term plan, endowment plan, or any life insurance policy (not employer-paid).' },
  { key: 'ppf',              label: 'PPF — Public Provident Fund',                      emoji: '📮', tag: '80C', description: 'A government savings scheme with a 15-year lock-in. Deposits in your PPF account are deductible.' },
  { key: 'elss',             label: 'ELSS — Tax saving mutual funds (SIP)',             emoji: '📈', tag: '80C', description: 'Equity Linked Savings Scheme. A type of mutual fund with a 3-year lock-in. SIP or lump sum investments qualify.' },
  { key: 'tuition',          label: "Children's school or college tuition fees",        emoji: '🎓', tag: '80C', description: 'Tuition fees you paid for up to 2 children at any Indian school or college. Not hostel or transport fees.' },
  { key: 'homeLoanPrincipal',label: 'Home loan — principal repayment',                  emoji: '🏡', tag: '80C', description: 'The principal portion of your home loan EMI (not the interest part). Check your loan statement.' },
  { key: 'nsc',              label: 'NSC or Post Office time deposit',                  emoji: '📬', tag: '80C', description: 'National Savings Certificate (NSC) or Post Office Fixed Deposits (5-year). Interest is also partly deductible.' },
]

const CAP_80C = 150000
const CAP_NPS = 50000

const QUESTIONS = [
  { q: 'What is the 80C limit?', a: 'The total deduction under Section 80C is capped at ₹1,50,000 per year. Even if you invest more, only ₹1,50,000 reduces your taxable income under the old regime. This limit has not changed in FY 2025-26.' },
  { q: 'My employer deducts EPF — is that the employee share or employer share?', a: 'Enter your share only — the amount deducted from your salary (not what your employer contributes on top). Your share is typically 12% of your basic pay. You\'ll see it under Deductions on your payslip.' },
  { q: 'What is the difference between NPS and EPF?', a: 'EPF (Employees\' Provident Fund) is mandatory for most salaried employees and appears on your payslip. NPS (National Pension System) is optional and goes into a pension account. They have different deduction sections.' },
  { q: 'I repay home loan EMIs — where does principal go?', a: 'The principal repayment portion of your home loan EMI goes under 80C (up to ₹1.5L total). The interest portion is under Section 24(b) — we\'ll ask about that separately.' },
  { q: 'I have invested more than ₹1,50,000 — will I still get the full benefit?', a: 'No. The 80C deduction is capped at ₹1,50,000. Anything above this limit does not reduce your tax further under the old regime. We apply the cap automatically.' },
]

// ─── Local FreqToggle ─────────────────────────────────────────────────────────

function FreqToggle({ freq, onChange }) {
  return (
    <div className="inline-flex rounded-lg border border-indigo-200 overflow-hidden bg-indigo-50/50 p-0.5 gap-0.5">
      {[{ val: 'monthly', label: 'Per month' }, { val: 'annual', label: 'Per year' }].map(opt => (
        <button
          key={opt.val}
          type="button"
          onClick={() => onChange(opt.val)}
          className={[
            'px-3 py-1 text-xs font-semibold rounded-md transition-all',
            freq === opt.val ? 'bg-white text-indigo-700 shadow-sm' : 'text-indigo-400 hover:text-indigo-600',
          ].join(' ')}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

// ─── S09_TaxSavingInvestments ─────────────────────────────────────────────────

export default function S09_TaxSavingInvestments(props) {
  const { data, update, goNext, goBack, skipTo, reset, progressStep, TOTAL_PROGRESS, step } = props
  const [errors, setErrors] = useState({})
  const faqRef = useRef(null)

  // Per-item frequency state (local only — stored values are always annual)
  const [frequencies, setFrequencies] = useState(() => {
    const init = {}
    INVESTMENT_ITEMS.forEach(({ key }) => { init[key] = FREQ_DEFAULTS[key] || 'annual' })
    return init
  })
  const [npsFreq, setNpsFreq] = useState('annual')

  // ── Helpers ──
  function getDisplayVal(key) {
    const annual = Number(data.investments80C?.[key]) || 0
    if (frequencies[key] === 'monthly') return annual > 0 ? Math.round(annual / 12) : ''
    return annual > 0 ? annual : ''
  }

  function handleItemChange(key, raw) {
    const num = Number(String(raw).replace(/[^0-9]/g, '')) || 0
    const annual = frequencies[key] === 'monthly' ? num * 12 : num
    update({ investments80C: { ...data.investments80C, [key]: annual || '' } })
    setErrors(prev => { const e = { ...prev }; delete e[key]; return e })
  }

  function toggleItem(key) {
    const cur = data.has80CItems || []
    const next = cur.includes(key) ? cur.filter(k => k !== key) : [...cur, key]
    // Clear value when unchecking
    const cleared = cur.includes(key) ? { ...data.investments80C, [key]: '' } : data.investments80C
    update({ has80CItems: next, investments80C: cleared })
    setErrors(prev => { const e = { ...prev }; delete e[key]; return e })
  }

  function getNpsDisplay() {
    const annual = Number(data.personalNPS) || 0
    if (npsFreq === 'monthly') return annual > 0 ? Math.round(annual / 12) : ''
    return annual > 0 ? annual : ''
  }

  function handleNpsChange(raw) {
    const num = Number(String(raw).replace(/[^0-9]/g, '')) || 0
    const annual = npsFreq === 'monthly' ? num * 12 : num
    update({ personalNPS: annual || '' })
    setErrors(prev => { const e = { ...prev }; delete e.personalNPS; return e })
  }

  // ── 80C running total ──
  const total80C = (data.has80CItems || []).reduce((sum, key) => sum + (Number(data.investments80C?.[key]) || 0), 0)
  const cappedTotal = Math.min(total80C, CAP_80C)
  const hitCap = total80C >= CAP_80C
  const progressPct = Math.min(100, Math.round((total80C / CAP_80C) * 100))
  const remaining = Math.max(0, CAP_80C - total80C)

  function handleNext() {
    const errs = {}
    ;(data.has80CItems || []).forEach(key => {
      if (!data.investments80C?.[key]) errs[key] = 'Please enter an amount.'
    })
    if (data.hasPersonalNPS === null) errs.hasPersonalNPS = 'Please answer this question.'
    if (data.hasPersonalNPS === true && !data.personalNPS) errs.personalNPS = 'Please enter your NPS investment amount.'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    goNext()
  }

  function handleBack() {
    if (!data.paysRent) skipTo(7)
    else goBack()
  }

  function formatINR(val) {
    if (!val) return ''
    return Number(val).toLocaleString('en-IN')
  }

  return (
    <StepWrapper
      goBack={handleBack} reset={reset} showProgress={true}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="Investments"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">📊</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">Tax Saving Investments</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight">Do you make any of these investments?</h1>
        <p className="text-sm text-gray-500">
          These reduce your tax under the old regime only. Tick all that apply.
        </p>

        {/* Investment checkbox cards */}
        <div className="space-y-2">
          {INVESTMENT_ITEMS.map(item => {
            const isChecked = (data.has80CItems || []).includes(item.key)
            const freq = frequencies[item.key]
            const displayVal = getDisplayVal(item.key)
            const annualVal = Number(data.investments80C?.[item.key]) || 0
            const hasFreq = item.key in FREQ_DEFAULTS

            return (
              <div key={item.key} className={`rounded-xl border-2 overflow-hidden transition-all ${isChecked ? 'border-indigo-600' : 'border-gray-200'}`}>
                {/* Checkbox row */}
                <button
                  type="button"
                  onClick={() => toggleItem(item.key)}
                  className={`w-full flex items-start gap-3 p-3 text-left transition-colors ${isChecked ? 'bg-indigo-50' : 'bg-white hover:bg-gray-50'}`}
                >
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 ${isChecked ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300 bg-white'}`}>
                    {isChecked && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-900">{item.emoji} {item.label}</span>
                      <span className="text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-full px-2 py-0.5">{item.tag}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                  </div>
                </button>

                {/* Sub-input */}
                {isChecked && (
                  <div className="px-3 pb-3 bg-indigo-50 border-t border-indigo-100 pt-3 space-y-2">
                    {hasFreq ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-indigo-600 font-medium">How are you entering this?</span>
                        <FreqToggle
                          freq={freq}
                          onChange={f => setFrequencies(prev => ({ ...prev, [item.key]: f }))}
                        />
                      </div>
                    ) : (
                      <p className="text-xs text-indigo-600 font-medium">Enter the annual total.</p>
                    )}

                    {/* Amount input */}
                    <div className="relative rounded-xl">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <span className="text-gray-400 text-sm font-medium">₹</span>
                      </div>
                      <input
                        id={`invest-${item.key}`}
                        type="text"
                        inputMode="numeric"
                        value={formatINR(displayVal)}
                        onChange={e => handleItemChange(item.key, e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="0"
                        className={`block w-full rounded-xl border pl-8 pr-9 py-2.5 text-sm text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none placeholder:text-gray-400 ${annualVal > 0 ? 'border-green-300 bg-green-50/30' : 'border-gray-200'}`}
                      />
                      {annualVal > 0 && (
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                          <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <label htmlFor={`invest-${item.key}`} className="text-xs text-gray-500">
                      {hasFreq ? (freq === 'monthly' ? 'Amount per month' : 'Amount per year') : 'Amount per year'}
                    </label>

                    {/* Annual equivalent */}
                    {hasFreq && freq === 'monthly' && annualVal > 0 && (
                      <p className="text-xs text-indigo-600 reveal">= ₹{annualVal.toLocaleString('en-IN')} per year (what we use for tax calculation)</p>
                    )}

                    {errors[item.key] && <p className="text-xs text-red-600" role="alert">{errors[item.key]}</p>}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Running 80C total */}
        {(data.has80CItems || []).length > 0 && (
          <div className="reveal p-4 bg-white border-2 border-gray-200 rounded-xl space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Your 80C total</span>
              <span className={`text-sm font-bold ${hitCap ? 'text-green-600' : 'text-gray-900'}`}>
                ₹{cappedTotal.toLocaleString('en-IN')} / ₹1,50,000
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${hitCap ? 'bg-green-500' : 'bg-indigo-600'}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
            {hitCap ? (
              <p className="text-xs text-green-700 font-medium">You've hit the ₹1,50,000 cap. Extra investments won't reduce tax further.</p>
            ) : (
              <p className="text-xs text-gray-500">₹{remaining.toLocaleString('en-IN')} more can still earn a tax benefit.</p>
            )}
          </div>
        )}

        {/* Personal NPS section */}
        <div className="pt-2 border-t border-gray-100 space-y-3">
          <div>
            <p className="text-sm font-semibold text-gray-800">Do you personally invest in NPS?</p>
            <p className="text-xs text-gray-500 mt-0.5">NPS = National Pension System. A government retirement scheme — separate from what your employer contributes.</p>
          </div>
          <div className="flex gap-2">
            {[{ val: true, label: 'Yes' }, { val: false, label: 'No' }].map(opt => (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => { update({ hasPersonalNPS: opt.val, personalNPS: opt.val ? data.personalNPS : '' }); setErrors(prev => { const e = {...prev}; delete e.hasPersonalNPS; delete e.personalNPS; return e }) }}
                className={[
                  'flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all',
                  data.hasPersonalNPS === opt.val ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errors.hasPersonalNPS && <p className="text-xs text-red-600" role="alert">{errors.hasPersonalNPS}</p>}

          {data.hasPersonalNPS === true && (
            <div className="reveal space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-indigo-600 font-medium">How are you entering this?</span>
                <FreqToggle freq={npsFreq} onChange={setNpsFreq} />
              </div>
              <div className="relative rounded-xl">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <span className="text-gray-400 text-sm font-medium">₹</span>
                </div>
                <input
                  id="nps-amount"
                  type="text"
                  inputMode="numeric"
                  value={formatINR(getNpsDisplay())}
                  onChange={e => handleNpsChange(e.target.value)}
                  placeholder="0"
                  className={`block w-full rounded-xl border pl-8 pr-9 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none placeholder:text-gray-400 ${Number(data.personalNPS) > 0 ? 'border-green-300 bg-green-50/30' : 'border-gray-200'}`}
                />
                {Number(data.personalNPS) > 0 && (
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </div>
              <label htmlFor="nps-amount" className="text-xs text-gray-500">{npsFreq === 'monthly' ? 'Amount per month' : 'Amount per year'}</label>
              {npsFreq === 'monthly' && Number(data.personalNPS) > 0 && (
                <p className="text-xs text-indigo-600 reveal">= ₹{Number(data.personalNPS).toLocaleString('en-IN')} per year</p>
              )}
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2 py-1">
                Capped at ₹50,000 for deduction. Any extra doesn't reduce tax further.
              </p>
              {errors.personalNPS && <p className="text-xs text-red-600" role="alert">{errors.personalNPS}</p>}
            </div>
          )}
        </div>

        <CommonQuestions ref={faqRef} questions={QUESTIONS} />

        <button
          onClick={handleNext}
          id="investments-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}
