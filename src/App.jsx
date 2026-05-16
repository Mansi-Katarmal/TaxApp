import { useState } from 'react'
import S01_Landing from './components/steps/S01_Landing.jsx'
import S02_FinancialYear from './components/steps/S02_FinancialYear.jsx'
import S03_AgeGroup from './components/steps/S03_AgeGroup.jsx'
import S04_SalaryDetails from './components/steps/S04_SalaryDetails.jsx'
import S05_SalaryComponents from './components/steps/S05_SalaryComponents.jsx'
import S06_OtherIncome from './components/steps/S06_OtherIncome.jsx'
import S07_PaysRent from './components/steps/S07_PaysRent.jsx'
import S08_RentDetails from './components/steps/S08_RentDetails.jsx'
import S09_TaxSavingInvestments from './components/steps/S09_TaxSavingInvestments.jsx'
import S10_HealthInsurance from './components/steps/S10_HealthInsurance.jsx'
import S11_HomeLoan from './components/steps/S11_HomeLoan.jsx'
import S12_TDSDeducted from './components/steps/S12_TDSDeducted.jsx'
import S13_Calculating from './components/steps/S13_Calculating.jsx'
import S14_Results from './components/steps/S14_Results.jsx'
import StepWrapper from './components/StepWrapper.jsx'

// ─── Global Initial State ────────────────────────────────────────────────────

export const INITIAL_STATE = {
  fy: '2025-26',
  ageGroup: null,
  basicSalaryMonthly: '',
  takeHomeSalaryMonthly: '',
  hasBonus: null,
  bonus: '',
  hasHRA: false,
  hraMonthly: '',
  hasProfTax: false,
  professionalTax: '',
  hasEmployerNPS: false,
  employerNPS: '',
  hasOtherIncome: null,
  fdInterest: '',
  savingsInterest: '',
  paysRent: null,
  monthlyRent: '',
  cityType: null,
  hasHRAInSalary: null,
  investments80C: {
    epf: '', lic: '', ppf: '', elss: '', tuition: '', homeLoanPrincipal: '', nsc: '',
  },
  has80CItems: [],
  hasPersonalNPS: null,
  personalNPS: '',
  hasSelfInsurance: null,
  selfInsurancePremium: '',
  hasParentInsurance: null,
  parentInsurancePremium: '',
  parentsAbove60: null,
  hasHomeLoan: null,
  loanOwnership: null,
  homeLoanInterest: '',
  hasTDS: null,
  tdsDeducted: '',
  bankTDS: '',
}

// ─── Step metadata ───────────────────────────────────────────────────────────

const STEP_LABELS = {
  1:  'Landing',
  2:  'Financial Year',
  3:  'Your Age Group',
  4:  'Salary Details',
  5:  'Salary Components',
  6:  'Other Income',
  7:  'Housing',
  8:  'Rent Details',
  9:  'Investments',
  10: 'Health Insurance',
  11: 'Home Loan',
  12: 'TDS Deducted',
  13: 'Calculating…',
  14: 'Results',
}

const STEP_ICONS = {
  1:'🏠', 2:'📅', 3:'🎂', 4:'💰', 5:'📋', 6:'💵',
  7:'🏠', 8:'🏠', 9:'📊', 10:'🏥', 11:'🏡', 12:'🧾',
  13:'⚙️', 14:'🎉',
}

const TOTAL_STEPS = 14
const PROGRESS_STEPS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const TOTAL_PROGRESS = 10

// ─── Scaffold placeholder (steps not yet implemented) ────────────────────────

function ScaffoldStep({ step, data, goNext, goBack, reset, progressStep, TOTAL_PROGRESS }) {
  return (
    <StepWrapper
      goBack={goBack} reset={reset}
      showProgress={PROGRESS_STEPS.includes(step)}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName={STEP_LABELS[step]}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">
            {STEP_ICONS[step]}
          </div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">
            {STEP_LABELS[step]}
          </span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight">{STEP_LABELS[step]}</h1>
        <p className="text-sm text-gray-500">This step will be implemented in a future phase.</p>

        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Current State</p>
          <div className="flex justify-between text-xs"><span className="text-gray-500">Age Group:</span><span className="font-medium text-gray-800">{data.ageGroup ?? '—'}</span></div>
          <div className="flex justify-between text-xs"><span className="text-gray-500">Take-home / mo:</span><span className="font-medium text-gray-800">{data.takeHomeSalaryMonthly ? `₹${Number(data.takeHomeSalaryMonthly).toLocaleString('en-IN')}` : '—'}</span></div>
          <div className="flex justify-between text-xs"><span className="text-gray-500">Basic / mo:</span><span className="font-medium text-gray-800">{data.basicSalaryMonthly ? `₹${Number(data.basicSalaryMonthly).toLocaleString('en-IN')}` : '—'}</span></div>
          <div className="flex justify-between text-xs"><span className="text-gray-500">Bonus (annual):</span><span className="font-medium text-gray-800">{data.bonus ? `₹${Number(data.bonus).toLocaleString('en-IN')}` : '—'}</span></div>
        </div>

        <button
          onClick={goNext}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}

// ─── Special full-page scaffolds (steps 13, 14) ──────────────────────────────

function FullPageScaffold({ step, data, goNext, goBack, reset }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <button onClick={reset} className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
              </svg>
            </div>
            <span className="text-sm font-bold text-gray-900">TaxClarity</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7 space-y-4 card-enter">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">{STEP_ICONS[step]}</div>
            <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">{STEP_LABELS[step]}</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">{STEP_LABELS[step]}</h1>
          <p className="text-sm text-gray-500">This full-page step will be implemented in a future phase.</p>

          <div className="flex gap-3 pt-2">
            {step > 1 && (
              <button onClick={goBack} className="flex-1 py-3 px-4 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">
                ← Back
              </button>
            )}
            <button onClick={step < TOTAL_STEPS ? goNext : reset} className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 px-6 rounded-xl text-sm shadow-md shadow-indigo-200">
              {step < TOTAL_STEPS ? 'Continue →' : 'Start Over'}
            </button>
          </div>
        </div>

        <p className="text-xs text-center text-gray-300 mt-6">Salaried individuals · FY 2025-26 · No data saved</p>
      </div>
    </div>
  )
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState(INITIAL_STATE)
  const [results, setResults] = useState(null)

  function update(fields) { setData(prev => ({ ...prev, ...fields })) }
  function goNext()  { setStep(s => Math.min(TOTAL_STEPS, s + 1)) }
  function goBack()  { setStep(s => Math.max(1, s - 1)) }
  function skipTo(n) { setStep(n) }
  function reset()   { setData(INITIAL_STATE); setResults(null); setStep(1) }

  const progressStep = PROGRESS_STEPS.indexOf(step) + 1
  const showProgress = PROGRESS_STEPS.includes(step)

  const shared = {
    data, update, goNext, goBack, skipTo, step, reset,
    progressStep, showProgress, TOTAL_PROGRESS, setResults, results,
  }

  // ── Step routing ──
  if (step === 1)  return <S01_Landing goNext={goNext} />
  if (step === 2)  return <S02_FinancialYear {...shared} />
  if (step === 3)  return <S03_AgeGroup {...shared} />
  if (step === 4)  return <S04_SalaryDetails {...shared} />
  if (step === 5)  return <S05_SalaryComponents {...shared} />
  if (step === 6)  return <S06_OtherIncome {...shared} />
  if (step === 7)  return <S07_PaysRent {...shared} />
  if (step === 8)  return <S08_RentDetails {...shared} />
  if (step === 9)  return <S09_TaxSavingInvestments {...shared} />
  if (step === 10) return <S10_HealthInsurance {...shared} />
  if (step === 11) return <S11_HomeLoan {...shared} />
  if (step === 12) return <S12_TDSDeducted {...shared} />
  if (step === 13) return <S13_Calculating data={data} setResults={setResults} goNext={goNext} />
  if (step === 14) return <S14_Results data={data} results={results} reset={reset} />

  return null
}
