import { useState, useRef } from 'react'
import StepWrapper from '../StepWrapper.jsx'
import NumberInput from '../NumberInput.jsx'
import FrequencyInput from '../FrequencyInput.jsx'
import CommonQuestions from '../CommonQuestions.jsx'
import ConfusedLink from '../ConfusedLink.jsx'

const QUESTIONS = [
  {
    q: 'What is "take-home salary"?',
    a: 'It\'s the exact amount your employer transfers to your bank account each month. It\'s after all deductions like EPF, professional tax, and TDS. Check your bank statement — that\'s your take-home.',
  },
  {
    q: 'What is "basic pay" on my salary slip?',
    a: 'Basic pay is a fixed component of your gross salary, usually shown as "Basic" or "Basic Pay" on your payslip. It\'s typically 40–50% of your CTC. Do not enter your full CTC here.',
  },
  {
    q: 'Should I enter my CTC or take-home?',
    a: 'Always enter your take-home (in-hand) salary — the amount credited to your bank each month. CTC includes many employer costs that don\'t reach your account.',
  },
  {
    q: 'What counts as a bonus?',
    a: 'Include performance bonuses, annual incentives, joining bonuses, or any extra payout from your employer beyond your fixed monthly salary. Do not include your regular monthly salary here.',
  },
  {
    q: 'My income is above ₹50 lakh — does this calculator work for me?',
    a: 'This calculator works for basic estimation, but incomes above ₹50 lakh may attract surcharge (10%–37%) which this calculator does not compute. We show a warning in this case. Please consult a CA for accuracy.',
  },
]

/**
 * S04_SalaryDetails.jsx
 */
export default function S04_SalaryDetails(props) {
  const { data, update, goNext, goBack, reset, progressStep, TOTAL_PROGRESS, step } = props
  const [errors, setErrors] = useState({})
  const faqRef = useRef(null)

  const annualTakeHome = Number(data.takeHomeSalaryMonthly) * 12
  const showSurchargeWarning = annualTakeHome > 5000000
  const showBasicWarning = Number(data.basicSalaryMonthly) > Number(data.takeHomeSalaryMonthly) &&
    Number(data.basicSalaryMonthly) > 0 && Number(data.takeHomeSalaryMonthly) > 0

  function handleNext() {
    const errs = {}
    if (!data.takeHomeSalaryMonthly) errs.takeHome = 'Please enter your monthly take-home salary.'
    if (!data.basicSalaryMonthly) errs.basic = 'Please enter your basic pay.'
    if (data.hasBonus === null) errs.hasBonus = 'Please answer whether you receive any extra pay.'
    if (data.hasBonus === true && !data.bonus) errs.bonus = 'Please enter the bonus amount, or choose No.'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    goNext()
  }

  function clearErr(field) {
    setErrors(prev => { const e = { ...prev }; delete e[field]; return e })
  }

  return (
    <StepWrapper
      goBack={goBack} reset={reset}
      showProgress={true}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="Salary Details"
    >
      <div className="space-y-5">
        {/* Step header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">💰</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">Your Salary</span>
        </div>

        <h1 className="text-xl font-bold text-gray-900 leading-tight">
          What does your salary look like?
        </h1>

        {/* Side-by-side salary inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <NumberInput
              id="take-home-monthly"
              label="Monthly take-home salary"
              value={data.takeHomeSalaryMonthly}
              onChange={v => { update({ takeHomeSalaryMonthly: v }); clearErr('takeHome') }}
              placeholder="e.g. 80,000"
              hint="The amount credited to your bank account each month — not your CTC or gross salary."
              required
            />
            {errors.takeHome && <p className="text-xs text-red-600 mt-1" role="alert">{errors.takeHome}</p>}
          </div>

          <div>
            <NumberInput
              id="basic-salary-monthly"
              label="Basic pay (monthly)"
              value={data.basicSalaryMonthly}
              onChange={v => { update({ basicSalaryMonthly: v }); clearErr('basic') }}
              placeholder="e.g. 40,000"
              hint="Find it on your payslip under 'Basic' or 'Basic Pay'."
              required
            />
            {errors.basic && <p className="text-xs text-red-600 mt-1" role="alert">{errors.basic}</p>}
            <ConfusedLink faqRef={faqRef} label="Not sure? See examples" />
          </div>
        </div>

        {/* Warnings */}
        {showBasicWarning && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
            ⚠️ <strong>Basic pay should be lower than take-home salary.</strong> Please double-check your salary slip — basic pay is just one component of what reaches your account.
          </div>
        )}
        {showSurchargeWarning && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
            ⚠️ Incomes above ₹50 lakh may attract surcharge (10%–37%), which this calculator does not compute. For accurate tax planning at this income level, please consult a Chartered Accountant.
          </div>
        )}

        {/* Live annual preview */}
        {Number(data.takeHomeSalaryMonthly) > 0 && (
          <div className="reveal px-4 py-2.5 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between">
            <span className="text-xs text-indigo-600 font-medium">Annual salary</span>
            <span className="text-sm font-bold text-indigo-800">
              ₹{annualTakeHome.toLocaleString('en-IN')}
            </span>
          </div>
        )}

        {/* Bonus section */}
        <div className="space-y-3 pt-1">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-1">
              Do you get any extra money apart from your fixed monthly salary?{' '}
              <span className="text-red-500">*</span>
            </p>
            <p className="text-xs text-gray-500 mb-3">
              Bonus, annual incentive, commission, or any one-time payment from your employer.
            </p>
            <div className="flex gap-2">
              {[{ val: true, label: 'Yes' }, { val: false, label: 'No' }].map(opt => (
                <button
                  key={String(opt.val)}
                  type="button"
                  onClick={() => {
                    update({ hasBonus: opt.val, bonus: opt.val ? data.bonus : '' })
                    clearErr('hasBonus')
                    clearErr('bonus')
                  }}
                  className={[
                    'flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all',
                    data.hasBonus === opt.val
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300',
                  ].join(' ')}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {errors.hasBonus && <p className="text-xs text-red-600 mt-1" role="alert">{errors.hasBonus}</p>}
          </div>

          {/* Bonus amount — shown when Yes */}
          {data.hasBonus === true && (
            <div className="reveal space-y-3 p-4 bg-blue-50 border border-blue-100 rounded-xl">
              <FrequencyInput
                id="bonus-amount"
                label="Bonus / incentive amount"
                value={data.bonus}
                onChange={v => { update({ bonus: v }); clearErr('bonus') }}
                placeholder="0"
                hint="Include all variable pay for FY 2025-26. Leave as 0 if unsure."
                note="Don't include your fixed monthly salary here."
              />
              {errors.bonus && <p className="text-xs text-red-600" role="alert">{errors.bonus}</p>}

              {/* Clarification sub-card */}
              <div className="bg-white rounded-lg p-3 text-xs text-gray-500 space-y-1">
                <p className="font-medium text-gray-700">Don't include:</p>
                <ul className="list-disc list-inside space-y-0.5 text-gray-500">
                  <li>Your fixed monthly salary</li>
                  <li>Reimbursements (travel, food, phone)</li>
                  <li>Employer's PF or NPS contributions</li>
                </ul>
              </div>
            </div>
          )}

          {/* No bonus confirmation */}
          {data.hasBonus === false && (
            <div className="reveal px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-500">
              Got it — we'll use only your fixed monthly salary.
            </div>
          )}

          {/* Combined annual preview */}
          {data.hasBonus === true && data.bonus > 0 && Number(data.takeHomeSalaryMonthly) > 0 && (
            <div className="reveal px-4 py-2.5 bg-green-50 border border-green-100 rounded-xl flex items-center justify-between">
              <span className="text-xs text-green-700 font-medium">Total annual income (salary + bonus)</span>
              <span className="text-sm font-bold text-green-800">
                ₹{(annualTakeHome + Number(data.bonus)).toLocaleString('en-IN')}
              </span>
            </div>
          )}
        </div>

        {/* FAQ */}
        <CommonQuestions ref={faqRef} questions={QUESTIONS} />

        {/* CTA */}
        <button
          onClick={handleNext}
          id="salary-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}
