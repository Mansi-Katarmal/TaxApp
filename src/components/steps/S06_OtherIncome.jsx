import { useState, useRef } from 'react'
import StepWrapper from '../StepWrapper.jsx'
import FrequencyInput from '../FrequencyInput.jsx'
import CommonQuestions from '../CommonQuestions.jsx'
import ConfusedLink from '../ConfusedLink.jsx'

const QUESTIONS = [
  { q: 'Where do I find FD interest earned?', a: 'Log into your bank\'s net banking or app → go to Statements or Account History → search for "Interest Credit" or "TDS Deducted". Your bank also sends a Form 16A at year-end showing total interest paid.' },
  { q: 'What counts as savings account interest?', a: 'The small amount your bank credits to your savings account periodically — usually a few hundred to a few thousand rupees per year depending on your balance. Check your bank statement for "Interest Credit" entries.' },
  { q: 'My bank deducted TDS on my FD — do I still enter the full interest?', a: 'Yes, always enter the full gross interest earned — not the amount after TDS. We\'ll ask about TDS deducted separately. This avoids double-counting.' },
  { q: 'The FD is in my spouse\'s or parent\'s name — do I include it?', a: 'No. Only include interest from FDs or accounts in your own name. Interest from accounts in another person\'s name is their income, not yours.' },
  { q: 'Is PPF or EPF interest taxable?', a: 'No. PPF interest and EPF interest (for contributions within limits) are fully exempt from tax. Do not include them here.' },
  { q: 'I don\'t know the exact FD interest amount', a: 'Use an estimate if needed — your bank app usually shows interest credited in the year under account statements. Alternatively, use your bank\'s FD calculator with the principal and rate. Entering 0 is also fine if the amount is negligible.' },
]

export default function S06_OtherIncome(props) {
  const { data, update, goNext, goBack, reset, progressStep, TOTAL_PROGRESS, step } = props
  const [errors, setErrors] = useState({})
  const faqRef = useRef(null)

  function handleNext() {
    if (data.hasOtherIncome === null) {
      setErrors({ hasOtherIncome: 'Please answer whether you earned any interest income.' })
      return
    }
    setErrors({})
    // If No, clear the amounts
    if (!data.hasOtherIncome) {
      update({ fdInterest: '', savingsInterest: '' })
    }
    goNext()
  }

  return (
    <StepWrapper
      goBack={goBack} reset={reset} showProgress={true}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="Other Income"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">💵</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">Other Income</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight">Did your bank pay you any interest this year?</h1>
        <p className="text-sm text-gray-500">
          Interest from Fixed Deposits (FD) and Savings accounts is added to your income and taxed. Many people forget this.{' '}
          <ConfusedLink faqRef={faqRef} label="What counts as interest income?" />
        </p>

        {/* Explainer cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-white border border-gray-200 rounded-xl p-3">
            <div className="flex items-start gap-2">
              <span className="text-lg">🏦</span>
              <div>
                <p className="text-xs font-semibold text-gray-800">Fixed Deposit (FD)</p>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">Interest earned on money locked in an FD for 1–5 years. Fully taxable. Bank deducts TDS at 10% if interest &gt; ₹40,000/year.</p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-3">
            <div className="flex items-start gap-2">
              <span className="text-lg">💳</span>
              <div>
                <p className="text-xs font-semibold text-gray-800">Savings Account</p>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">The small interest your bank pays on the balance in your regular account. Up to ₹10,000 is exempt under Section 80TTA (below 60 years).</p>
              </div>
            </div>
          </div>
        </div>

        {/* Yes/No toggle */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">
            Did you earn any interest from FDs or savings accounts in FY 2025-26?{' '}
            <span className="text-red-500">*</span>
          </p>
          <div className="flex gap-2">
            {[{ val: true, label: 'Yes' }, { val: false, label: 'No' }].map(opt => (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => { update({ hasOtherIncome: opt.val }); setErrors({}) }}
                className={[
                  'flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all',
                  data.hasOtherIncome === opt.val
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errors.hasOtherIncome && (
            <p className="text-xs text-red-600 mt-1" role="alert">{errors.hasOtherIncome}</p>
          )}
        </div>

        {/* If Yes — show inputs */}
        {data.hasOtherIncome === true && (
          <div className="reveal space-y-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
            <FrequencyInput
              id="fd-interest"
              label="FD interest earned (this financial year)"
              value={data.fdInterest}
              onChange={v => update({ fdInterest: v })}
              placeholder="0"
              hint="Add all FDs together. Enter 0 if you have no FDs."
            />
            <FrequencyInput
              id="savings-interest"
              label="Savings account interest earned"
              value={data.savingsInterest}
              onChange={v => update({ savingsInterest: v })}
              placeholder="0"
              hint="Usually a small amount. Check your annual bank statement. Enter 0 if negligible."
            />
            <p className="text-xs text-blue-700">
              💡 Tip: open your bank app → Statements → search for "Interest Credit" entries.
            </p>
          </div>
        )}

        {/* If No */}
        {data.hasOtherIncome === false && (
          <div className="reveal px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-500">
            Got it — we'll only use your salary income for the calculation.
          </div>
        )}

        <CommonQuestions ref={faqRef} questions={QUESTIONS} />

        <button
          onClick={handleNext}
          id="other-income-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}
