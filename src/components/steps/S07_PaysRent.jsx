import { useState, useRef } from 'react'
import StepWrapper from '../StepWrapper.jsx'
import CommonQuestions from '../CommonQuestions.jsx'

const QUESTIONS = [
  { q: 'What counts as "paying rent"?', a: 'You must personally pay rent — in cash, bank transfer, or cheque — to a landlord. If you live in your own home, your parents\' home, or employer-provided accommodation without paying rent, choose No.' },
  { q: 'I pay rent but don\'t have a formal agreement — does it count?', a: 'For HRA exemption purposes, you should ideally have a rental agreement and rent receipts. If you pay rent informally (e.g. to parents), it can still qualify — but you\'d need documentation to claim it officially during ITR filing.' },
  { q: 'My spouse pays the rent, not me — what should I choose?', a: 'Choose No. HRA exemption is only available to the person who personally pays the rent. If your spouse pays, you cannot claim HRA even if the property is rented.' },
]

export default function S07_PaysRent(props) {
  const { data, update, goNext, goBack, reset, skipTo, progressStep, TOTAL_PROGRESS, step } = props
  const [error, setError] = useState('')
  const faqRef = useRef(null)

  function handleNext() {
    if (data.paysRent === null) { setError('Please answer this question to continue.'); return }
    setError('')
    if (!data.paysRent) {
      // Skip rent details, go to investments (step 9)
      skipTo(9)
    } else {
      goNext()
    }
  }

  return (
    <StepWrapper
      goBack={goBack} reset={reset} showProgress={true}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="Housing"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">🏠</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">Housing</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight">
          Do you live in a rented house and personally pay the rent?
        </h1>
        <p className="text-sm text-gray-500">
          If yes, you may be eligible for HRA exemption under the old regime, which can significantly reduce your taxable income.
        </p>

        {/* Yes/No toggle */}
        <div className="flex gap-2">
          {[{ val: true, label: 'Yes, I pay rent' }, { val: false, label: 'No' }].map(opt => (
            <button
              key={String(opt.val)}
              type="button"
              onClick={() => { update({ paysRent: opt.val }); setError('') }}
              className={[
                'flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all',
                data.paysRent === opt.val
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300',
              ].join(' ')}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {error && <p className="text-xs text-red-600" role="alert">{error}</p>}

        {/* No — amber info */}
        {data.paysRent === false && (
          <div className="reveal bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
            <p className="font-medium mb-1">No HRA exemption will be applied.</p>
            <p>Since you don't pay rent, HRA (if present in your salary) will be fully taxable under the old regime. The new regime is unaffected.</p>
          </div>
        )}

        {/* Yes — info */}
        {data.paysRent === true && (
          <div className="reveal bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-800">
            We'll ask for your rent amount and city in the next step to calculate your exact HRA exemption.
          </div>
        )}

        <CommonQuestions ref={faqRef} questions={QUESTIONS} />

        <button
          onClick={handleNext}
          id="pays-rent-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}
