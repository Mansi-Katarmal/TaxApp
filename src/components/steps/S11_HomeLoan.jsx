import { useState, useRef } from 'react'
import StepWrapper from '../StepWrapper.jsx'
import FrequencyInput from '../FrequencyInput.jsx'
import CommonQuestions from '../CommonQuestions.jsx'

const CAP_24B = 200000

const OWNERSHIP_OPTIONS = [
  {
    value: 'own',
    label: 'I own it myself',
    desc: 'The home loan is fully in your name. Full deduction up to ₹2,00,000.',
  },
  {
    value: 'joint',
    label: 'Joint loan (with spouse or co-owner)',
    desc: 'Both owners can each claim up to ₹2,00,000 — enter only your share of the interest.',
  },
  {
    value: 'other',
    label: 'Someone else owns it / I\'m a co-applicant only',
    desc: 'If the property is not registered in your name, you generally cannot claim this deduction.',
  },
]

const QUESTIONS = [
  { q: 'Is the home loan interest deduction available in the new regime?', a: 'No. Section 24(b) home loan interest deduction is NOT available under the new tax regime. This deduction applies only to the old regime. If you switch to the new regime, you lose this benefit.' },
  { q: 'My home is under construction — can I still claim?', a: 'No. You can only claim Section 24(b) for a completed, self-occupied property. For under-construction property, interest can be claimed in 5 equal instalments after construction is complete.' },
  { q: 'What is "interest" vs "principal" in my EMI?', a: 'Every EMI you pay has two parts: principal (reduces your loan balance) and interest (the cost of borrowing). Check your annual loan statement or amortisation schedule from your bank to find the annual interest paid.' },
  { q: 'I have a second home — can I claim deduction for that?', a: 'For a second let-out property, there\'s no ₹2,00,000 cap on interest deduction, but losses can only be set off against other property income, with ₹2,00,000 limit on set-off against salary. This calculator is simplified for self-occupied property only.' },
  { q: 'Our loan is joint — how do I split the interest?', a: 'Each co-borrower can claim up to ₹2,00,000 of their share of interest paid. If interest is split equally, both claim equal amounts. Enter only YOUR share of annual interest here.' },
]

export default function S11_HomeLoan(props) {
  const { data, update, goNext, goBack, reset, progressStep, TOTAL_PROGRESS, step } = props
  const [errors, setErrors] = useState({})
  const faqRef = useRef(null)

  function clearErr(...fields) {
    setErrors(prev => {
      const e = { ...prev }
      fields.forEach(f => delete e[f])
      return e
    })
  }

  function handleNext() {
    const errs = {}
    if (data.hasHomeLoan === null) errs.hasHomeLoan = 'Please answer this question.'
    if (data.hasHomeLoan === true) {
      if (!data.loanOwnership) errs.loanOwnership = 'Please select who owns the property.'
      if (data.loanOwnership !== 'other' && !data.homeLoanInterest) errs.homeLoanInterest = 'Please enter your annual home loan interest.'
    }
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    if (!data.hasHomeLoan) update({ loanOwnership: null, homeLoanInterest: '' })
    goNext()
  }

  const annualInterest = Number(data.homeLoanInterest) || 0
  const cappedInterest = Math.min(annualInterest, CAP_24B)
  const hitCap = annualInterest >= CAP_24B
  const showInput = data.hasHomeLoan === true && data.loanOwnership && data.loanOwnership !== 'other'

  return (
    <StepWrapper
      goBack={goBack} reset={reset} showProgress={true}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="Home Loan"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">🏡</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">Home Loan</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight">
          Do you repay a home loan for a property you live in?
        </h1>
        <p className="text-sm text-gray-500">
          The interest portion of your EMI can be deducted under Section 24(b) — but only under the old tax regime.
        </p>

        {/* New regime note */}
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3">
          <svg className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
          </svg>
          <p className="text-xs text-amber-800">
            <strong>New Regime note:</strong> This deduction is not available in the new regime. We'll still record it to accurately compare both regimes for you.
          </p>
        </div>

        {/* Yes/No toggle */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">
            Are you currently repaying a home loan? <span className="text-red-500">*</span>
          </p>
          <div className="flex gap-2">
            {[{ val: true, label: 'Yes' }, { val: false, label: 'No' }].map(opt => (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => { update({ hasHomeLoan: opt.val }); clearErr('hasHomeLoan', 'loanOwnership', 'homeLoanInterest') }}
                className={[
                  'flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all',
                  data.hasHomeLoan === opt.val
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errors.hasHomeLoan && <p className="text-xs text-red-600 mt-1" role="alert">{errors.hasHomeLoan}</p>}
        </div>

        {/* If Yes — ownership type */}
        {data.hasHomeLoan === true && (
          <div className="reveal space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Who owns the property? <span className="text-red-500">*</span></p>
              <div className="space-y-2">
                {OWNERSHIP_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => { update({ loanOwnership: opt.value }); clearErr('loanOwnership', 'homeLoanInterest') }}
                    className={[
                      'w-full p-3.5 rounded-xl border-2 text-left flex items-start gap-3 transition-all',
                      data.loanOwnership === opt.value
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50',
                    ].join(' ')}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${data.loanOwnership === opt.value ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300 bg-white'}`}>
                      {data.loanOwnership === opt.value && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
              {errors.loanOwnership && <p className="text-xs text-red-600 mt-1" role="alert">{errors.loanOwnership}</p>}
            </div>

            {/* Other ownership note */}
            {data.loanOwnership === 'other' && (
              <div className="reveal bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
                Since the property is not registered in your name, you likely cannot claim the Section 24(b) deduction. We'll skip this for your calculation.
              </div>
            )}

            {/* Interest input */}
            {showInput && (
              <div className="reveal space-y-3">
                <FrequencyInput
                  id="home-loan-interest"
                  label="Home loan interest paid this year"
                  value={data.homeLoanInterest}
                  onChange={v => { update({ homeLoanInterest: v }); clearErr('homeLoanInterest') }}
                  placeholder="0"
                  hint="Check your annual loan statement from your bank — look for 'Interest paid in FY 2025-26'."
                  note="Only the interest portion — not the principal (EMI total minus principal = interest)."
                />
                {errors.homeLoanInterest && <p className="text-xs text-red-600" role="alert">{errors.homeLoanInterest}</p>}

                {/* Cap preview */}
                {annualInterest > 0 && (
                  <div className="reveal p-3 bg-indigo-50 border border-indigo-100 rounded-xl space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-indigo-600">Your interest entered</span>
                      <span className="font-semibold text-indigo-800">₹{annualInterest.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-indigo-600">Deduction we'll apply (Section 24b cap ₹2L)</span>
                      <span className={`font-bold ${hitCap ? 'text-orange-600' : 'text-green-700'}`}>
                        ₹{cappedInterest.toLocaleString('en-IN')}
                      </span>
                    </div>
                    {hitCap && (
                      <p className="text-[11px] text-orange-700 mt-1">
                        ₹2,00,000 cap applied — the extra ₹{(annualInterest - CAP_24B).toLocaleString('en-IN')} won't reduce your taxable income.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* No home loan */}
        {data.hasHomeLoan === false && (
          <div className="reveal px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-500">
            No home loan interest deduction will be applied.
          </div>
        )}

        <CommonQuestions ref={faqRef} questions={QUESTIONS} />

        <button
          onClick={handleNext}
          id="home-loan-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}
