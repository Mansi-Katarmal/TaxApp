import { useState, useRef } from 'react'
import StepWrapper from '../StepWrapper.jsx'
import NumberInput from '../NumberInput.jsx'
import CommonQuestions from '../CommonQuestions.jsx'
import { computeTax } from '../../taxEngine.js'

const QUESTIONS = [
  { q: 'Where do I find TDS deducted by my employer?', a: 'Check your Form 16 (Part A) from your employer — it shows total TDS deducted for the financial year. Alternatively, check your payslips: sum up the TDS or Income Tax deducted each month.' },
  { q: 'What is TDS on FD interest?', a: 'If your FD interest exceeds ₹40,000 in a year, your bank deducts TDS at 10% and deposits it with the government. You\'ll see this in your Form 26AS on the Income Tax website.' },
  { q: 'What if no TDS was deducted at all?', a: 'Enter 0 for employer TDS. This is common for salaries below ₹7.5 lakh in the new regime (where tax liability is zero). We\'ll calculate whether you owe any additional tax.' },
  { q: 'My Form 16 hasn\'t been issued yet — what should I do?', a: 'Use your payslips instead. Add up the "Income Tax" or "TDS" deduction column across all 12 months. The total is your employer\'s TDS for the year. Form 16 Part A also appears on the IT portal.' },
]

// ─── TDS Position Card ────────────────────────────────────────────────────────

function TDSPositionCard({ type, amount }) {
  if (!type) return null

  const configs = {
    refund: {
      icon: '🎉',
      title: 'Expected Tax Refund',
      desc: `You've paid ₹${amount.toLocaleString('en-IN')} more than your tax liability. File your ITR to claim this refund.`,
      bg: 'bg-green-50',
      border: 'border-green-200',
      textColor: 'text-green-800',
      amtColor: 'text-green-700',
    },
    payable: {
      icon: '⚠️',
      title: 'Additional Tax Due',
      desc: `You still owe ₹${amount.toLocaleString('en-IN')} in taxes. Pay this via Advance Tax or Self-Assessment Tax before filing ITR.`,
      bg: 'bg-red-50',
      border: 'border-red-200',
      textColor: 'text-red-800',
      amtColor: 'text-red-700',
    },
    settled: {
      icon: '✅',
      title: 'Tax Fully Settled',
      desc: 'Your TDS exactly matches your tax liability. No refund or extra payment needed.',
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      textColor: 'text-gray-700',
      amtColor: 'text-gray-600',
    },
  }

  const c = configs[type]
  return (
    <div className={`reveal p-4 rounded-xl border ${c.bg} ${c.border} space-y-1`}>
      <div className="flex items-center gap-2">
        <span>{c.icon}</span>
        <p className={`text-sm font-bold ${c.textColor}`}>{c.title}</p>
        {amount > 0 && (
          <span className={`ml-auto text-base font-black ${c.amtColor}`}>
            ₹{amount.toLocaleString('en-IN')}
          </span>
        )}
      </div>
      <p className={`text-xs ${c.textColor} opacity-80 leading-relaxed`}>{c.desc}</p>
    </div>
  )
}

// ─── S12_TDSDeducted ──────────────────────────────────────────────────────────

export default function S12_TDSDeducted(props) {
  const { data, update, goNext, goBack, reset, progressStep, TOTAL_PROGRESS, step, skipTo } = props
  const [errors, setErrors] = useState({})
  const faqRef = useRef(null)

  const hasFDInterest = data.hasOtherIncome && Number(data.fdInterest) > 0

  function clearErr(...fields) {
    setErrors(prev => {
      const e = { ...prev }
      fields.forEach(f => delete e[f])
      return e
    })
  }

  // ── Live TDS position preview ──
  let tdsPosition = null
  try {
    if (Number(data.takeHomeSalaryMonthly) > 0) {
      const results = computeTax(data)
      const recommended = results.recommended
      const totalTax = recommended === 'new' ? results.newRegime.totalTax : results.oldRegime.totalTax
      const employerTDS = Number(data.tdsDeducted) || 0
      const bankTDS = hasFDInterest ? (Number(data.bankTDS) || 0) : 0
      const totalTDS = employerTDS + bankTDS
      const diff = totalTDS - totalTax
      if (data.hasTDS === true && (employerTDS > 0 || bankTDS > 0)) {
        if (diff > 0)       tdsPosition = { type: 'refund',  amount: diff }
        else if (diff < 0)  tdsPosition = { type: 'payable', amount: Math.abs(diff) }
        else                tdsPosition = { type: 'settled', amount: 0 }
      }
    }
  } catch { /* incomplete data */ }

  function handleNext() {
    const errs = {}
    if (data.hasTDS === null) errs.hasTDS = 'Please answer this question.'
    if (data.hasTDS === true && data.tdsDeducted === '' && data.tdsDeducted !== 0) {
      errs.tdsDeducted = 'Please enter the TDS amount (enter 0 if none was deducted).'
    }
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    if (!data.hasTDS) update({ tdsDeducted: '', bankTDS: '' })
    goNext()
  }

  return (
    <StepWrapper
      goBack={goBack} reset={reset} showProgress={true}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="TDS Deducted"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">🧾</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">TDS Deducted</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight">
          How much TDS has your employer already deducted?
        </h1>
        <p className="text-sm text-gray-500">
          TDS (Tax Deducted at Source) is the advance tax your employer deducts from your salary each month. Knowing this tells us whether you're due a refund or owe more tax.
        </p>

        {/* Quick tip */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-800">
          💡 <strong>Where to find it:</strong> Check your payslip under "Deductions" — look for "Income Tax" or "TDS". Add up all 12 months, OR check Form 16 Part A from your employer.
        </div>

        {/* Yes/No toggle */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">
            Has your employer deducted any TDS from your salary this year? <span className="text-red-500">*</span>
          </p>
          <div className="flex gap-2">
            {[
              { val: true, label: 'Yes, TDS was deducted' },
              { val: false, label: 'No / Not Sure' },
            ].map(opt => (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => { update({ hasTDS: opt.val }); clearErr('hasTDS', 'tdsDeducted') }}
                className={[
                  'flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all',
                  data.hasTDS === opt.val
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errors.hasTDS && <p className="text-xs text-red-600 mt-1" role="alert">{errors.hasTDS}</p>}
        </div>

        {/* TDS inputs */}
        {data.hasTDS === true && (
          <div className="reveal space-y-4">
            {/* Employer TDS */}
            <NumberInput
              id="employer-tds"
              label="TDS deducted by your employer (full year)"
              value={data.tdsDeducted}
              onChange={v => { update({ tdsDeducted: v }); clearErr('tdsDeducted') }}
              placeholder="0"
              hint="Sum of all 'Income Tax' deductions across your 12 payslips. Enter 0 if your employer deducted nothing."
              required
            />
            {errors.tdsDeducted && <p className="text-xs text-red-600" role="alert">{errors.tdsDeducted}</p>}

            {/* Bank TDS — only shown when user has FD interest */}
            {hasFDInterest && (
              <div className="reveal space-y-2">
                <NumberInput
                  id="bank-tds"
                  label="TDS deducted by your bank on FD interest"
                  value={data.bankTDS}
                  onChange={v => update({ bankTDS: v })}
                  placeholder="0"
                  hint="Usually 10% of FD interest if it exceeds ₹40,000. Check your bank statement or Form 26AS. Enter 0 if not applicable."
                />
              </div>
            )}

            {/* Live TDS position preview */}
            <TDSPositionCard
              type={tdsPosition?.type}
              amount={tdsPosition?.amount}
            />
          </div>
        )}

        {/* No TDS info */}
        {data.hasTDS === false && (
          <div className="reveal space-y-2">
            <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-600 space-y-1">
              <p className="font-medium">Possible reasons TDS wasn't deducted:</p>
              <ul className="list-disc list-inside space-y-0.5 text-gray-500">
                <li>Your tax liability is zero (e.g. income under ₹7.5L in new regime)</li>
                <li>You submitted Form 15G/15H</li>
                <li>You declared deductions that bring your taxable income to zero</li>
              </ul>
            </div>
            <p className="text-xs text-gray-500 px-1">We'll still show you your tax liability. If there is any tax due, you can pay it as Self-Assessment Tax before filing ITR.</p>
          </div>
        )}

        <CommonQuestions ref={faqRef} questions={QUESTIONS} />

        <button
          onClick={handleNext}
          id="tds-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex items-center justify-center gap-2"
        >
          <span>Calculate My Tax</span>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
          </svg>
        </button>
      </div>
    </StepWrapper>
  )
}
