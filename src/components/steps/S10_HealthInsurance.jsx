import { useState, useRef } from 'react'
import StepWrapper from '../StepWrapper.jsx'
import NumberInput from '../NumberInput.jsx'
import CommonQuestions from '../CommonQuestions.jsx'

const QUESTIONS = [
  { q: 'My company pays for group health insurance — does that count?', a: 'No. The premium for group health insurance paid by your employer does not qualify for 80D deduction, as you didn\'t personally pay for it. Only premiums you pay from your own pocket count.' },
  { q: 'Can my father claim if I pay his premium?', a: 'Yes! If you pay the premium for your parents\' health insurance from your own account, you can claim the 80D deduction — even if the policy is in your father\'s name.' },
  { q: 'Does in-laws\' insurance qualify?', a: 'No. Section 80D covers only your own policy (self, spouse, children) and your own parents\' policies. In-laws do not qualify.' },
  { q: 'My parents are uninsured and above 60 — can I still claim the ₹50,000 limit?', a: 'No. The enhanced ₹50,000 limit applies only if you actually pay a health insurance premium for parents above 60. Without a policy, there is no deduction.' },
  { q: 'I have no health insurance at all — what happens?', a: 'No deduction under 80D will be applied. This is a missed tax saving opportunity. Consider buying a basic health plan — premiums are relatively small and the tax benefit can be significant.' },
]

// ─── InsuranceCard (local sub-component) ─────────────────────────────────────

function InsuranceCard({ badgeNum, badgeLabel, title, subtitle, cap, checked, onToggle, amount, onAmountChange, amountError, children }) {
  return (
    <div className={`rounded-xl border-2 overflow-hidden transition-all ${checked ? 'border-indigo-600' : 'border-gray-200'}`}>
      {/* Card header */}
      <div className={`px-4 py-3 flex items-start gap-3 ${checked ? 'bg-indigo-50' : 'bg-gray-50'}`}>
        <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
          {badgeNum}
        </span>
        <div>
          <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-0.5">{badgeLabel}</p>
          <p className="text-sm font-semibold text-gray-900">{title}</p>
          <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
        </div>
      </div>

      {/* Yes/No toggle */}
      <div className="px-4 py-3 bg-white border-t border-gray-100">
        <p className="text-xs font-medium text-gray-600 mb-2">Do you personally pay a premium for this group?</p>
        <div className="flex gap-2">
          {[{ val: true, label: 'Yes, I pay' }, { val: false, label: 'No' }].map(opt => (
            <button
              key={String(opt.val)}
              type="button"
              onClick={() => onToggle(opt.val)}
              className={[
                'flex-1 py-2 rounded-xl border-2 text-sm font-medium transition-all',
                checked === opt.val
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300',
              ].join(' ')}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Amount area when yes */}
      {checked === true && (
        <div className="px-4 pb-4 bg-indigo-50 border-t border-indigo-100 pt-3 space-y-3">
          <NumberInput
            id={`insurance-${badgeNum}`}
            label="How much do you pay per year?"
            value={amount}
            onChange={onAmountChange}
            placeholder="0"
            note={`Tax benefit capped at ₹${cap.toLocaleString('en-IN')} per year`}
          />
          {amountError && <p className="text-xs text-red-600" role="alert">{amountError}</p>}
          {children}
        </div>
      )}
    </div>
  )
}

// ─── S10_HealthInsurance ──────────────────────────────────────────────────────

export default function S10_HealthInsurance(props) {
  const { data, update, goNext, goBack, reset, progressStep, TOTAL_PROGRESS, step } = props
  const [errors, setErrors] = useState({})
  const faqRef = useRef(null)

  const isSeniorOrAbove = data.ageGroup === 'senior' || data.ageGroup === 'superSenior'
  const selfCap     = isSeniorOrAbove ? 50000 : 25000
  const parentCap   = data.parentsAbove60 ? 50000 : 25000

  function handleSelfToggle(val) {
    update({ hasSelfInsurance: val, selfInsurancePremium: val ? data.selfInsurancePremium : '' })
    setErrors(prev => { const e = { ...prev }; delete e.hasSelfInsurance; delete e.selfInsurancePremium; return e })
  }

  function handleParentToggle(val) {
    update({ hasParentInsurance: val, parentInsurancePremium: val ? data.parentInsurancePremium : '', parentsAbove60: val ? data.parentsAbove60 : null })
    setErrors(prev => { const e = { ...prev }; delete e.hasParentInsurance; delete e.parentInsurancePremium; delete e.parentsAbove60; return e })
  }

  function handleNext() {
    const errs = {}
    if (data.hasSelfInsurance === null) errs.hasSelfInsurance = 'Please answer Card 1.'
    if (data.hasSelfInsurance === true && !data.selfInsurancePremium) errs.selfInsurancePremium = 'Please enter your premium amount.'
    if (data.hasParentInsurance === null) errs.hasParentInsurance = 'Please answer Card 2.'
    if (data.hasParentInsurance === true && !data.parentInsurancePremium) errs.parentInsurancePremium = 'Please enter the premium amount.'
    if (data.hasParentInsurance === true && data.parentsAbove60 === null) errs.parentsAbove60 = 'Please select your parents\' age group.'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    goNext()
  }

  const bothNo = data.hasSelfInsurance === false && data.hasParentInsurance === false

  return (
    <StepWrapper
      goBack={goBack} reset={reset} showProgress={true}
      progressStep={progressStep} TOTAL_PROGRESS={TOTAL_PROGRESS}
      step={step} data={data} stepName="Health Insurance"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-sm">🏥</div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">Health Insurance</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 leading-tight">Do you pay for health insurance?</h1>
        <p className="text-sm text-gray-500">
          There are <strong>two separate tax benefits</strong> here — one for insuring yourself and one for insuring your parents. Answer both cards below.{' '}
          <span className="text-xs text-gray-400">Section 80D — old regime only</span>
        </p>

        {/* Card 1 — Self */}
        <InsuranceCard
          badgeNum="1"
          badgeLabel="Your policy"
          title="For you, your spouse or children"
          subtitle="Any health insurance policy that covers you or your immediate family"
          cap={selfCap}
          checked={data.hasSelfInsurance}
          onToggle={handleSelfToggle}
          amount={data.selfInsurancePremium}
          onAmountChange={v => { update({ selfInsurancePremium: v }); setErrors(p => { const e = {...p}; delete e.selfInsurancePremium; return e }) }}
          amountError={errors.selfInsurancePremium}
        />
        {errors.hasSelfInsurance && <p className="text-xs text-red-600" role="alert">{errors.hasSelfInsurance}</p>}

        {/* Card 2 — Parents */}
        <InsuranceCard
          badgeNum="2"
          badgeLabel="Your parents' policy"
          title="For your mother or father"
          subtitle="A separate policy covering your own parents (not in-laws)"
          cap={parentCap}
          checked={data.hasParentInsurance}
          onToggle={handleParentToggle}
          amount={data.parentInsurancePremium}
          onAmountChange={v => { update({ parentInsurancePremium: v }); setErrors(p => { const e = {...p}; delete e.parentInsurancePremium; return e }) }}
          amountError={errors.parentInsurancePremium}
        >
          {/* Parent age question — inside card when yes */}
          <div className="space-y-2 pt-1">
            <p className="text-xs font-medium text-gray-700">How old are your parents?</p>
            <p className="text-xs text-gray-500">This changes the cap — ₹50,000 if above 60, ₹25,000 if below 60.</p>
            <div className="flex gap-2">
              {[{ val: true, label: 'Above 60' }, { val: false, label: 'Below 60' }].map(opt => (
                <button
                  key={String(opt.val)}
                  type="button"
                  onClick={() => { update({ parentsAbove60: opt.val }); setErrors(p => { const e = {...p}; delete e.parentsAbove60; return e }) }}
                  className={[
                    'flex-1 py-2 rounded-xl border-2 text-sm font-medium transition-all',
                    data.parentsAbove60 === opt.val
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300',
                  ].join(' ')}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {errors.parentsAbove60 && <p className="text-xs text-red-600" role="alert">{errors.parentsAbove60}</p>}
          </div>
        </InsuranceCard>
        {errors.hasParentInsurance && <p className="text-xs text-red-600" role="alert">{errors.hasParentInsurance}</p>}

        {/* Neither pays feedback */}
        {bothNo && (
          <div className="reveal bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
            <p className="font-medium">No 80D deduction will be applied.</p>
            <p className="mt-0.5">Consider buying health insurance — it protects you and reduces your tax liability under the old regime.</p>
          </div>
        )}

        <CommonQuestions ref={faqRef} questions={QUESTIONS} />

        <button
          onClick={handleNext}
          id="health-insurance-continue-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 active:from-indigo-800 active:to-purple-800 text-white font-bold py-3 px-6 rounded-xl text-sm transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue →
        </button>
      </div>
    </StepWrapper>
  )
}
