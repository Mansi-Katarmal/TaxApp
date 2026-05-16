import { useState } from 'react'
import {
  NEW_REGIME_SLABS,
  OLD_REGIME_SLABS_BELOW60,
  OLD_REGIME_SLABS_SENIOR,
  OLD_REGIME_SLABS_SUPER_SENIOR,
} from '../../constants.js'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(n)  { return `₹${Number(n || 0).toLocaleString('en-IN')}` }
function fmtN(n) { return Number(n || 0).toLocaleString('en-IN') }
function pct(n, total) {
  if (!total) return '0.00%'
  return ((n / total) * 100).toFixed(2) + '%'
}
function slabLabel(prev, upTo) {
  if (prev === 0) return upTo === null ? 'All income' : `Up to ${fmt(upTo)}`
  return upTo === null ? `Above ${fmt(prev)}` : `${fmt(prev + 1)} – ${fmt(upTo)}`
}
function buildSlabRows(taxableIncome, slabs) {
  const rows = []
  let prev = 0
  for (const slab of slabs) {
    const upper = slab.upTo ?? Infinity
    const inBand = Math.max(0, Math.min(taxableIncome, upper) - prev)
    rows.push({ label: slabLabel(prev, slab.upTo), rate: `${(slab.rate * 100).toFixed(0)}%`, inBand, tax: Math.round(inBand * slab.rate), active: inBand > 0 && slab.rate > 0 })
    prev = slab.upTo ?? Infinity
    if (taxableIncome <= upper) break
  }
  return rows
}
function getOldSlabs(ageGroup) {
  if (ageGroup === 'superSenior') return OLD_REGIME_SLABS_SUPER_SENIOR
  if (ageGroup === 'senior')      return OLD_REGIME_SLABS_SENIOR
  return OLD_REGIME_SLABS_BELOW60
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({ letter, title }) {
  return (
    <div className="flex items-center gap-2 mt-6 mb-3">
      <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">{letter}</div>
      <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide">{title}</h2>
    </div>
  )
}

function Row({ label, value, green, bold, muted, indent }) {
  return (
    <div className={`flex justify-between items-center py-1 ${indent ? 'pl-3' : ''}`}>
      <span className={`text-xs ${muted ? 'text-gray-400' : 'text-gray-600'} ${indent ? 'text-gray-500' : ''}`}>{label}</span>
      <span className={`text-xs font-semibold ${bold ? 'text-sm font-bold' : ''} ${green ? 'text-green-600' : muted ? 'text-gray-400' : 'text-gray-800'}`}>{value}</span>
    </div>
  )
}

function ResultBox({ label, value, indigo }) {
  return (
    <div className={`flex justify-between items-center rounded-lg px-3 py-2 mt-1 ${indigo ? 'bg-indigo-50 border border-indigo-100' : 'bg-gray-100 border border-gray-200'}`}>
      <span className={`text-xs ${indigo ? 'text-indigo-700' : 'text-gray-500'}`}>{label}</span>
      <span className={`text-sm font-bold ${indigo ? 'text-indigo-800' : 'text-gray-800'}`}>{value}</span>
    </div>
  )
}

function SlabTable({ taxableIncome, slabs }) {
  const rows = buildSlabRows(taxableIncome, slabs)
  return (
    <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100 my-2">
      <div className="grid grid-cols-4 gap-1 px-3 py-2 bg-gray-100/70 border-b border-gray-200">
        {['Income Slab', 'Rate', 'Your Income', 'Tax'].map((h, i) => (
          <span key={h} className={`text-[10px] font-bold text-gray-500 uppercase ${i > 0 ? 'text-center' : ''}`}>{h}</span>
        ))}
      </div>
      {rows.map((r, i) => (
        <div key={i} className={`grid grid-cols-4 gap-1 px-3 py-1.5 text-[11px] border-b border-gray-100 last:border-0 ${r.active ? 'bg-indigo-50/60 text-indigo-700 font-semibold' : 'text-gray-400'}`}>
          <span className="truncate">{r.label}</span>
          <span className="text-center">{r.rate}</span>
          <span className="text-right">{fmtN(r.inBand)}</span>
          <span className="text-right">{fmtN(r.tax)}</span>
        </div>
      ))}
    </div>
  )
}

function TDSCard({ tds }) {
  if (!tds) return null
  const configs = {
    refund:  { icon: '🎉', bg: 'bg-green-50', border: 'border-green-200', title: 'Tax Refund Expected', titleColor: 'text-green-800', amtColor: 'text-green-700', desc: 'You have paid more TDS than your actual tax. File your ITR to claim this refund from the Income Tax Department.' },
    payable: { icon: '⚠️', bg: 'bg-red-50',   border: 'border-red-200',   title: 'Additional Tax Due',     titleColor: 'text-red-800',   amtColor: 'text-red-700',   desc: 'Your employer has deducted less TDS than your actual tax liability. Pay the remaining amount as Self-Assessment Tax before filing ITR.' },
    settled: { icon: '✅', bg: 'bg-gray-50',  border: 'border-gray-200',  title: 'Tax Fully Settled',      titleColor: 'text-gray-800',  amtColor: 'text-gray-600',  desc: 'Your TDS matches your tax liability exactly. No additional payment or refund needed. Just file your ITR.' },
  }
  const c = configs[tds.type]
  return (
    <div className={`rounded-2xl border-2 ${c.bg} ${c.border} p-5`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl">{c.icon}</span>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-bold ${c.titleColor} mb-0.5`}>{c.title}</p>
          {tds.amount > 0 && <p className={`text-2xl font-black ${c.amtColor} mb-1`}>{fmt(tds.amount)}</p>}
          <p className={`text-xs ${c.titleColor} opacity-80 leading-relaxed`}>{c.desc}</p>
        </div>
      </div>
    </div>
  )
}

// ─── S14_Results ──────────────────────────────────────────────────────────────

export default function S14_Results({ data, results, reset }) {
  const [activeRegime, setActiveRegime] = useState(null)

  // If results failed to compute (e.g. partial data), show error
  if (!results) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 gap-4">
        <p className="text-gray-600 text-sm">Something went wrong. Please try again.</p>
        <button onClick={reset} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm">Start Over</button>
      </div>
    )
  }

  const { newRegime, oldRegime, recommended, savings, tds } = results
  const regime = activeRegime ?? recommended
  const active  = regime === 'new' ? newRegime  : oldRegime
  const other   = regime === 'new' ? oldRegime  : newRegime
  const slabs   = regime === 'new' ? NEW_REGIME_SLABS : getOldSlabs(data.ageGroup)

  const effRate = active.grossIncome > 0 ? ((active.totalTax / active.grossIncome) * 100).toFixed(1) : '0.0'
  const effRateOther = other.grossIncome > 0 ? ((other.totalTax / other.grossIncome) * 100).toFixed(1) : '0.0'

  return (
    <div className="min-h-screen bg-[#FAFAFA]">

      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-bold text-gray-900 leading-none">TaxClarity</div>
              <div className="text-[10px] text-gray-400 mt-0.5 hidden sm:block">FY 2025-26 Tax Summary</div>
            </div>
          </div>
          <button
            onClick={reset}
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 rounded-full px-3 py-1.5 transition-colors"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            New Calculation
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">

        {/* ── Recommendation Banner ── */}
        <div className={`rounded-2xl p-5 sm:p-6 text-white ${
          recommended === 'new'
            ? 'bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700'
            : 'bg-gradient-to-r from-emerald-600 to-teal-700'
        }`}>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl shrink-0">
              {savings > 0 ? '💰' : '✅'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white/70 uppercase tracking-wide mb-1">Our Recommendation</p>
              <h1 className="text-xl sm:text-2xl font-extrabold leading-tight mb-1">
                {recommended === 'new' ? 'Switch to the New Tax Regime' : 'Stick with the Old Tax Regime'}
              </h1>
              {savings > 0 ? (
                <p className="text-sm text-white/80">
                  You save <strong className="text-white text-base">{fmt(savings)}</strong> compared to the {recommended === 'new' ? 'Old' : 'New'} Regime ({fmt(other.totalTax)})
                </p>
              ) : (
                <p className="text-sm text-white/80">Both regimes result in the same tax. You can choose either.</p>
              )}
            </div>
          </div>
        </div>

        {/* ── Side-by-side Regime Cards ── */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: 'new', label: 'New Regime', reg: newRegime },
            { key: 'old', label: 'Old Regime', reg: oldRegime },
          ].map(({ key, label, reg }) => {
            const isRec   = key === recommended
            const isActive = key === regime
            const eff = reg.grossIncome > 0 ? ((reg.totalTax / reg.grossIncome) * 100).toFixed(1) : '0.0'
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveRegime(key)}
                className={[
                  'rounded-2xl p-4 text-left transition-all border-2',
                  isActive ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 bg-white hover:border-gray-300',
                ].join(' ')}
              >
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`text-xs font-bold ${isActive ? 'text-indigo-700' : 'text-gray-600'}`}>{label}</span>
                  {isRec && (
                    <span className="text-[10px] font-bold text-green-700 bg-green-100 border border-green-200 rounded-full px-1.5 py-0.5">Best</span>
                  )}
                  {isActive && !isRec && (
                    <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-100 rounded-full px-1.5 py-0.5">Viewing</span>
                  )}
                </div>
                <p className={`text-2xl font-black ${isActive ? 'text-indigo-800' : 'text-gray-800'} mb-0.5`}>{fmt(reg.totalTax)}</p>
                <p className="text-xs text-gray-500">{eff}% effective rate</p>
              </button>
            )
          })}
        </div>
        <p className="text-xs text-gray-400 -mt-2">Tap a card to switch the breakdown view between regimes.</p>

        {/* ── Regime indicator ── */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-900">
            {regime === 'new' ? 'New' : 'Old'} Regime Breakdown
          </span>
          <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-2.5 py-1">
            Taxable income: {fmt(active.taxableIncome)}
          </span>
        </div>

        {/* ── White card: full breakdown ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-7">

          {/* Section A — Income */}
          <SectionHeader letter="A" title="Your Income" />
          <Row label="Annual salary (take-home)" value={fmt((Number(data.takeHomeSalaryMonthly) || 0) * 12)} />
          {Number(data.bonus) > 0 && <Row label="Bonus / incentive" value={fmt(data.bonus)} />}
          {Number(data.fdInterest) > 0 && <Row label="FD interest" value={fmt(data.fdInterest)} />}
          {Number(data.savingsInterest) > 0 && <Row label="Savings account interest" value={fmt(data.savingsInterest)} />}
          <ResultBox label="= Gross Income" value={fmt(active.grossIncome)} />

          {/* Section B — Deductions */}
          <SectionHeader letter="B" title={`Deductions (${regime === 'new' ? 'New Regime' : 'Old Regime'})`} />
          <Row label="Standard deduction" value={`− ${fmt(active.standardDeduction)}`} green />
          {active.professionalTaxDeduction > 0 && <Row label="Professional tax" value={`− ${fmt(active.professionalTaxDeduction)}`} green />}
          {active.employerNPSDeduction > 0 && <Row label="Employer NPS [80CCD(2)]" value={`− ${fmt(active.employerNPSDeduction)}`} green />}
          {regime === 'old' && active.hraExemption > 0 && <Row label="HRA exemption [10(13A)]" value={`− ${fmt(active.hraExemption)}`} green />}
          {regime === 'old' && active.deduction80C > 0 && <Row label="80C investments" value={`− ${fmt(active.deduction80C)}`} green />}
          {regime === 'old' && active.deduction80D > 0 && <Row label="80D health insurance" value={`− ${fmt(active.deduction80D)}`} green />}
          {regime === 'old' && active.deductionPersonalNPS > 0 && <Row label="Personal NPS [80CCD(1B)]" value={`− ${fmt(active.deductionPersonalNPS)}`} green />}
          {regime === 'old' && active.deductionHomeLoanInterest > 0 && <Row label="Home loan interest [24b]" value={`− ${fmt(active.deductionHomeLoanInterest)}`} green />}
          {regime === 'old' && active.deduction80TTA_TTB > 0 && <Row label="Savings/FD interest [80TTA/TTB]" value={`− ${fmt(active.deduction80TTA_TTB)}`} green />}
          {regime === 'new' && active.employerNPSDeduction === 0 && (
            <p className="text-xs text-gray-400 mt-1 p-2 bg-gray-50 rounded-lg">New regime: only standard deduction of ₹75,000 applies.</p>
          )}
          <ResultBox label="= Taxable Income" value={fmt(active.taxableIncome)} indigo />

          {/* Section C — Tax */}
          <SectionHeader letter="C" title="Tax Calculation" />
          <SlabTable taxableIncome={active.taxableIncome} slabs={slabs} />
          {active.rebate > 0 && <Row label="Section 87A rebate" value={`− ${fmt(active.rebate)}`} green />}
          {active.marginalRelief > 0 && <Row label="Marginal relief" value={`− ${fmt(active.marginalRelief)}`} green />}
          <Row label="Health & Education Cess (4%)" value={active.cess > 0 ? `+ ${fmt(active.cess)}` : '₹0'} muted={active.cess === 0} />

          {/* Total Tax bar */}
          <div className="mt-3 flex justify-between items-center bg-indigo-600 rounded-xl px-4 py-3">
            <span className="text-sm font-bold text-indigo-200">Total Tax Payable</span>
            <span className="text-2xl font-black text-white">{fmt(active.totalTax)}</span>
          </div>

          {/* Effective rate */}
          <div className="mt-2 flex justify-between text-xs px-1">
            <span className="text-gray-500">Effective tax rate</span>
            <span className="font-semibold text-gray-700">{pct(active.totalTax, active.grossIncome)} of gross income</span>
          </div>
        </div>

        {/* ── TDS Position ── */}
        {tds && (
          <div>
            <h2 className="text-sm font-bold text-gray-800 mb-3">Your TDS Position</h2>
            <TDSCard tds={tds} />
            {tds.type !== 'settled' && (
              <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-600 space-y-1">
                <p className="font-semibold text-gray-700">What to do next:</p>
                {tds.type === 'refund' && (
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>File your ITR (Income Tax Return) — refund is credited to your bank account after processing</li>
                    <li>ITR deadline: 31 July 2026 for salaried individuals (without audit)</li>
                    <li>Declare the {recommended === 'new' ? 'New' : 'Old'} Regime explicitly in your ITR</li>
                  </ul>
                )}
                {tds.type === 'payable' && (
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>Pay {fmt(tds.amount)} as Self-Assessment Tax before filing ITR</li>
                    <li>Use Challan 280 on the Income Tax portal (tin.nsdl.com)</li>
                    <li>Add interest under Section 234A/B/C if filing late or tax was under-paid during the year</li>
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── Savings comparison detail ── */}
        {savings > 0 && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-5">
            <h2 className="text-sm font-bold text-gray-800 mb-3">Why {recommended === 'new' ? 'New' : 'Old'} Regime is better for you</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-xl p-3 border border-gray-200">
                <p className="text-xs text-gray-500 mb-1">{recommended === 'new' ? 'New' : 'Old'} Regime (Recommended)</p>
                <p className="text-xl font-black text-green-700">{fmt(recommended === 'new' ? newRegime.totalTax : oldRegime.totalTax)}</p>
                <p className="text-xs text-green-600 font-medium mt-0.5">{pct(recommended === 'new' ? newRegime.totalTax : oldRegime.totalTax, active.grossIncome)} effective rate</p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-gray-200">
                <p className="text-xs text-gray-500 mb-1">{recommended === 'new' ? 'Old' : 'New'} Regime</p>
                <p className="text-xl font-black text-gray-500 line-through">{fmt(recommended === 'new' ? oldRegime.totalTax : newRegime.totalTax)}</p>
                <p className="text-xs text-gray-400 mt-0.5">{effRateOther}% effective rate</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 bg-green-100 rounded-xl px-3 py-2">
              <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <p className="text-xs font-bold text-green-800">You save {fmt(savings)} by choosing the right regime</p>
            </div>
          </div>
        )}

        {/* ── Disclaimer ── */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-gray-500 leading-relaxed">
          <p className="font-semibold text-gray-600 mb-1">⚠️ Disclaimer</p>
          <p>This is an estimate based on the information you provided. This tool does not account for surcharges on income above ₹50 lakh, alternate minimum tax (AMT), or complex scenarios like house property loss set-off, capital gains, or income from business. Please consult a qualified Chartered Accountant before filing your ITR.</p>
        </div>

        {/* ── Start Over ── */}
        <div className="flex flex-col sm:flex-row gap-3 pb-8">
          <button
            onClick={reset}
            id="results-start-over-btn"
            className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3.5 px-6 rounded-2xl text-sm transition-all shadow-md shadow-indigo-200 flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Start a New Calculation
          </button>
          <button
            onClick={() => window.print()}
            className="sm:flex-none flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border-2 border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print / Save as PDF
          </button>
        </div>

      </div>
    </div>
  )
}
