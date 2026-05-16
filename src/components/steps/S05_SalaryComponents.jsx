import { useState, useRef } from 'react'
import StepWrapper from '../StepWrapper.jsx'
import NumberInput from '../NumberInput.jsx'
import FrequencyInput from '../FrequencyInput.jsx'
import CommonQuestions from '../CommonQuestions.jsx'
import ConfusedLink from '../ConfusedLink.jsx'

const COMPONENTS = [
  {
    key: 'hasHRA',
    amountKey: 'hraMonthly',
    label: 'HRA — House Rent Allowance',
    tag: 'Section 10(13A)',
    emoji: '🏠',
    description: 'A part of your salary meant for rent. Can be partially tax-free if you pay rent.',
    inputLabel: 'How much HRA do you receive per month?',
    placeholder: 'e.g. 15,000',
    inputHint: 'Find it on your salary slip under Earnings.',
    isMonthly: true,
  },
  {
    key: 'hasProfTax',
    amountKey: 'professionalTax',
    label: 'Professional Tax',
    tag: 'Section 16(iii)',
    emoji: '🏛️',
    description: 'State govt tax deducted monthly from your salary. Usually ₹200/month (max ₹2,400/year).',
    inputLabel: 'How much Professional Tax is deducted?',
    placeholder: '200',
    note: 'Usually ₹200/month = ₹2,400/year. Maximum is ₹2,500 per year.',
    isFrequency: true,
  },
  {
    key: 'hasEmployerNPS',
    amountKey: 'employerNPS',
    label: 'Employer NPS contribution',
    tag: 'Section 80CCD(2)',
    emoji: '🏦',
    description: 'Your company puts money into your NPS retirement account as part of your pay package.',
    inputLabel: 'How much does your employer contribute to NPS?',
    placeholder: '0',
    inputHint: 'Check your CTC breakdown or salary slip. This is your employer\'s contribution, not yours.',
    isFrequency: true,
  },
]

const QUESTIONS = [
  { q: 'What is HRA and do I have it?', a: 'HRA (House Rent Allowance) is a component of your salary slip listed under "Earnings". It is not your take-home salary — it\'s a named allowance. Check your payslip. If you see "HRA" listed, you have it.' },
  { q: 'What is professional tax?', a: 'Professional tax is a state government tax, usually ₹200/month (₹2,400/year). It\'s deducted from your salary and appears as "Professional Tax" or "PT" on your payslip under Deductions. Not all states levy this.' },
  { q: 'What is Employer NPS contribution?', a: 'Some companies contribute to your NPS (National Pension System) account as part of your total CTC. This is different from what you personally invest in NPS. Check your CTC breakdown or offer letter.' },
  { q: 'I have HRA but I don\'t pay rent — should I tick it?', a: 'Yes, still tick HRA if your salary slip shows it. We\'ll ask later whether you pay rent. HRA exemption only applies if you pay rent, but we need to know the HRA amount regardless.' },
  { q: 'Is employer EPF the same as employer NPS?', a: 'No. EPF (Employees\' Provident Fund) is separate from NPS. EPF contributions are handled internally and already reflected in your take-home. Only tick this if your company separately contributes to NPS.' },
]

export default function S05_SalaryComponents(props) {
  const { data, update, goNext, goBack, reset, progressStep, TOTAL_PROGRESS, step } = props
  const [errors, setErrors] = useState({})
  const faqRef = useRef(null)

  function toggleComponent(key) {
    update({ [key]: !data[key] })
    setErrors(prev => { const e = { ...prev }; delete e[key]; return e })
  }

  function handleNext() {
    const errs = {}
    COMPONENTS.forEach(comp => {
      if (data[comp.key] && !data[comp.amountKey]) {
        errs[comp.key] = `Please enter the ${comp.inputLabel.toLowerCase()}`
      }
    })
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    goNext()
  }

  return (
    <StepWrapper
      goBack={goBack} reset={reset} showProgress={true}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="Salary Components"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">📋</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">Salary Components</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight">Does your salary slip show any of these?</h1>
        <p className="text-sm text-gray-500">
          Tick all that appear on your slip. Leave the rest blank.{' '}
          <ConfusedLink faqRef={faqRef} label="What are these?" />
        </p>

        {/* Component checkbox cards */}
        <div className="space-y-3">
          {COMPONENTS.map(comp => {
            const isChecked = !!data[comp.key]
            return (
              <div
                key={comp.key}
                className={`rounded-xl border-2 overflow-hidden transition-all ${
                  isChecked ? 'border-indigo-600' : 'border-gray-200'
                }`}
              >
                {/* Checkbox header row */}
                <button
                  type="button"
                  onClick={() => toggleComponent(comp.key)}
                  className={`w-full flex items-start gap-3 p-3 text-left transition-colors ${
                    isChecked ? 'bg-indigo-50' : 'bg-white hover:bg-gray-50'
                  }`}
                >
                  {/* Custom checkbox */}
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                    isChecked ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300 bg-white'
                  }`}>
                    {isChecked && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-900">{comp.emoji} {comp.label}</span>
                      <span className="text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-full px-2 py-0.5">{comp.tag}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{comp.description}</p>
                  </div>
                </button>

                {/* Sub-input when checked */}
                {isChecked && (
                  <div className="px-4 pb-4 bg-indigo-50 border-t border-indigo-100 pt-3">
                    {comp.isMonthly ? (
                      <NumberInput
                        id={`${comp.key}-amount`}
                        label={comp.inputLabel}
                        value={data[comp.amountKey]}
                        onChange={v => { update({ [comp.amountKey]: v }); setErrors(prev => { const e = {...prev}; delete e[comp.key]; return e }) }}
                        placeholder={comp.placeholder}
                        hint={comp.inputHint}
                        note={comp.note}
                      />
                    ) : (
                      <FrequencyInput
                        id={`${comp.key}-amount`}
                        label={comp.inputLabel}
                        value={data[comp.amountKey]}
                        onChange={v => { update({ [comp.amountKey]: v }); setErrors(prev => { const e = {...prev}; delete e[comp.key]; return e }) }}
                        placeholder={comp.placeholder}
                        hint={comp.inputHint}
                        note={comp.note}
                      />
                    )}
                    {errors[comp.key] && (
                      <p className="text-xs text-red-600 mt-1" role="alert">{errors[comp.key]}</p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <p className="text-xs text-gray-400 text-center">
          If none of these appear on your slip, leave them all unticked and continue.
        </p>

        <CommonQuestions ref={faqRef} questions={QUESTIONS} />

        <button
          onClick={handleNext}
          id="salary-comp-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}
