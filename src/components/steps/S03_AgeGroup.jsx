import { useState, useRef } from 'react'
import StepWrapper from '../StepWrapper.jsx'
import CommonQuestions from '../CommonQuestions.jsx'

const AGE_OPTIONS = [
  {
    value: 'below60',
    label: 'Below 60 years',
    tag: null,
    description: 'Basic exemption: ₹2,50,000 under old regime',
  },
  {
    value: 'senior',
    label: '60 to 79 years',
    tag: 'Senior Citizen',
    description: 'Basic exemption: ₹3,00,000 under old regime',
  },
  {
    value: 'superSenior',
    label: '80 years or above',
    tag: 'Super Senior Citizen',
    description: 'Basic exemption: ₹5,00,000 under old regime',
  },
]

const QUESTIONS = [
  {
    q: 'Does my age affect the new tax regime?',
    a: 'No. The new tax regime has the same slabs for everyone regardless of age. Age only affects the old regime — senior citizens get a higher basic exemption limit.',
  },
  {
    q: 'I turn 60 this year — which age group should I choose?',
    a: 'Choose "60 to 79 years" if you will be 60 years old at any point during FY 2025-26 (April 2025 to March 2026). The benefit applies for the whole year once you qualify.',
  },
  {
    q: 'What is the senior citizen benefit in the old regime?',
    a: 'Senior citizens (60–79) get a basic exemption of ₹3,00,000 instead of ₹2,50,000. Super seniors (80+) get ₹5,00,000 and are also exempt from the Section 87A rebate restriction.',
  },
]

/**
 * S03_AgeGroup.jsx
 */
export default function S03_AgeGroup(props) {
  const { data, update, goNext, goBack, reset, progressStep, TOTAL_PROGRESS, step } = props
  const [error, setError] = useState('')
  const faqRef = useRef(null)

  function handleNext() {
    if (!data.ageGroup) { setError('Please select your age group to continue.'); return }
    setError('')
    goNext()
  }

  return (
    <StepWrapper
      goBack={goBack} reset={reset}
      showProgress={true}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="Your Age Group"
    >
      <div className="space-y-4">
        {/* Step header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">🎂</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">About You</span>
        </div>

        <h1 className="text-xl font-bold text-gray-900 leading-tight">
          Which age group do you fall in?
        </h1>
        <p className="text-sm text-gray-500">
          Age affects the tax-free income limit under the old regime.
        </p>

        {/* Age options */}
        <div className="space-y-2">
          {AGE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              id={`age-${opt.value}`}
              onClick={() => { update({ ageGroup: opt.value }); setError('') }}
              className={[
                'w-full p-4 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-3 text-left',
                data.ageGroup === opt.value
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50',
              ].join(' ')}
            >
              {/* Custom radio circle */}
              <div className={[
                'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5',
                data.ageGroup === opt.value
                  ? 'border-indigo-600 bg-indigo-600'
                  : 'border-gray-300 bg-white',
              ].join(' ')}>
                {data.ageGroup === opt.value && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-gray-900">{opt.label}</span>
                  {opt.tag && (
                    <span className="text-xs font-medium text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-full px-2 py-0.5">
                      {opt.tag}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{opt.description}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Validation error */}
        {error && (
          <p className="text-xs text-red-600" role="alert">{error}</p>
        )}

        {/* FAQ */}
        <CommonQuestions ref={faqRef} questions={QUESTIONS} />

        {/* CTA */}
        <button
          onClick={handleNext}
          id="age-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}
