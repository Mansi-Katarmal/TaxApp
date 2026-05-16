import { useState, useRef } from 'react'
import StepWrapper from '../StepWrapper.jsx'
import NumberInput from '../NumberInput.jsx'
import CommonQuestions from '../CommonQuestions.jsx'

const CITY_OPTIONS = [
  {
    value: 'metro',
    label: 'Metro city',
    desc: 'Delhi, Mumbai, Kolkata, or Chennai',
    pct: '50% of basic salary',
  },
  {
    value: 'nonMetro',
    label: 'Non-metro city',
    desc: 'Any other city or town in India',
    pct: '40% of basic salary',
  },
]

const QUESTIONS = [
  { q: 'Which cities count as "metro" for HRA?', a: 'Only four cities: Delhi (including NCR), Mumbai (including Thane/Navi Mumbai), Kolkata, and Chennai. If you live in Bangalore, Hyderabad, Pune, Ahmedabad, or any other city — choose Non-metro.' },
  { q: 'How is HRA exemption calculated?', a: 'The exemption is the lowest of: (1) Actual HRA received from employer, (2) 50% of basic salary for metro / 40% for non-metro, and (3) Annual rent paid minus 10% of annual basic salary. We compute all three automatically.' },
  { q: 'Should I include maintenance charges in my monthly rent?', a: 'No. Only include the actual rent amount, not maintenance charges, parking fees, or electricity. Maintenance is not considered for HRA calculation.' },
  { q: 'I have HRA in my salary but the HRA exemption is zero — why?', a: 'If your annual rent paid minus 10% of your annual basic salary is zero or negative, your HRA exemption will be zero. This happens when rent is low relative to your basic salary. It\'s mathematically correct.' },
]

export default function S08_RentDetails(props) {
  const { data, update, goNext, goBack, reset, progressStep, TOTAL_PROGRESS, step } = props
  const [errors, setErrors] = useState({})
  const faqRef = useRef(null)

  function handleNext() {
    const errs = {}
    if (!data.monthlyRent) errs.monthlyRent = 'Please enter your monthly rent.'
    if (!data.cityType) errs.cityType = 'Please select your city type.'
    if (data.hasHRAInSalary === null) errs.hasHRAInSalary = 'Please answer this question.'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    goNext()
  }

  function clearErr(field) {
    setErrors(prev => { const e = { ...prev }; delete e[field]; return e })
  }

  return (
    <StepWrapper
      goBack={goBack} reset={reset} showProgress={true}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="Rent Details"
    >
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">🏠</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">Rent Details</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight">Tell us about your rent</h1>

        {/* Monthly rent */}
        <div>
          <NumberInput
            id="monthly-rent"
            label="Monthly rent paid"
            value={data.monthlyRent}
            onChange={v => { update({ monthlyRent: v }); clearErr('monthlyRent') }}
            placeholder="e.g. 20,000"
            hint="Enter your actual monthly rent — not including maintenance or electricity."
            required
          />
          {errors.monthlyRent && <p className="text-xs text-red-600 mt-1" role="alert">{errors.monthlyRent}</p>}
        </div>

        {/* City type */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">
            Which city do you live in? <span className="text-red-500">*</span>
          </p>
          <div className="space-y-2">
            {CITY_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => { update({ cityType: opt.value }); clearErr('cityType') }}
                className={[
                  'w-full p-4 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-3 text-left',
                  data.cityType === opt.value
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50',
                ].join(' ')}
              >
                <div className={[
                  'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5',
                  data.cityType === opt.value ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300 bg-white',
                ].join(' ')}>
                  {data.cityType === opt.value && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
                  <p className="text-xs text-indigo-600 font-medium mt-1">HRA cap: {opt.pct}</p>
                </div>
              </button>
            ))}
          </div>
          {errors.cityType && <p className="text-xs text-red-600 mt-1" role="alert">{errors.cityType}</p>}
        </div>

        {/* HRA in salary */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-1">
            Does your salary slip show an HRA component? <span className="text-red-500">*</span>
          </p>
          <p className="text-xs text-gray-500 mb-3">
            This is the same HRA you may have ticked in the previous step. Even if you didn't tick it, answer honestly.
          </p>
          <div className="flex gap-2">
            {[{ val: true, label: 'Yes, it does' }, { val: false, label: 'No HRA on my slip' }].map(opt => (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => { update({ hasHRAInSalary: opt.val }); clearErr('hasHRAInSalary') }}
                className={[
                  'flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all',
                  data.hasHRAInSalary === opt.val
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errors.hasHRAInSalary && <p className="text-xs text-red-600 mt-1" role="alert">{errors.hasHRAInSalary}</p>}

          {data.hasHRAInSalary === false && (
            <div className="reveal mt-2 bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
              Without an HRA component in your salary, you cannot claim HRA exemption — even if you pay rent. Your rent details will not affect your taxable income.
            </div>
          )}
        </div>

        <CommonQuestions ref={faqRef} questions={QUESTIONS} />

        <button
          onClick={handleNext}
          id="rent-details-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}
