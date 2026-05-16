import StepWrapper from '../StepWrapper.jsx'

/**
 * S02_FinancialYear.jsx
 * Props: { data, update, goNext, goBack, reset, progressStep, showProgress, TOTAL_PROGRESS, step }
 */
export default function S02_FinancialYear(props) {
  const { data, goNext, goBack, reset, progressStep, showProgress, TOTAL_PROGRESS, step } = props

  return (
    <StepWrapper
      goBack={goBack} reset={reset}
      showProgress={false}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="Financial Year"
    >
      <div className="space-y-4">
        {/* Step header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">📅</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">Financial Year</span>
        </div>

        <h1 className="text-xl font-bold text-gray-900 leading-tight">
          Which financial year are you calculating tax for?
        </h1>

        {/* Pre-selected locked option */}
        <div className="p-4 bg-indigo-50 border-2 border-indigo-600 rounded-xl flex items-center gap-3">
          <div className="w-5 h-5 rounded-full border-2 border-indigo-600 bg-indigo-600 flex items-center justify-center shrink-0">
            <div className="w-2 h-2 rounded-full bg-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">FY 2025-26</p>
            <p className="text-xs text-gray-500 mt-0.5">April 2025 to March 2026</p>
          </div>
          <span className="ml-auto text-xs font-medium text-indigo-600 bg-white border border-indigo-200 rounded-full px-2.5 py-0.5">
            Selected
          </span>
        </div>

        {/* Info box */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
          <p className="text-sm text-blue-800 font-medium mb-1">About this financial year</p>
          <p className="text-xs text-blue-700 leading-relaxed">
            Tax rules change every year with the Union Budget. This calculator uses the exact slabs and deduction limits announced for FY 2025-26, including the updated new regime slabs and the revised ₹75,000 standard deduction.
          </p>
        </div>

        {/* CTA */}
        <button
          onClick={goNext}
          id="fy-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}
