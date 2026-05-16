/**
 * S01_Landing.jsx — Landing page (no StepWrapper, no TaxPreviewPanel)
 * Props: { goNext }
 */
export default function S01_Landing({ goNext }) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col">

      {/* ── Header ── */}
      <header className="w-full max-w-6xl mx-auto px-6 sm:px-10 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
            </svg>
          </div>
          <span className="text-sm font-bold text-gray-900 tracking-tight">TaxClarity</span>
        </div>
        <span className="text-xs font-medium text-gray-500 bg-gray-100 rounded-full px-3 py-1">
          FY 2025-26
        </span>
      </header>

      {/* ── Hero ── */}
      <section className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-10 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* Left column */}
          <div>
            {/* Badge pill */}
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-full px-3 py-1 w-fit mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              Know. Compare. Save.
            </div>

            {/* H1 */}
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-[1.1] tracking-tight mb-5">
              Find out{' '}
              <span className="text-indigo-600 underline decoration-indigo-200 decoration-4 underline-offset-4">
                which tax regime
              </span>{' '}
              saves you more money this year.
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-gray-500 leading-relaxed mb-8 max-w-md">
              Answer a few simple questions about your salary and expenses. We'll compare both tax regimes and show you which one saves you more money — with a clear rupee-by-rupee estimate.
            </p>

            {/* Trust bullets */}
            <div className="flex flex-wrap gap-4 mb-10">
              {[
                { icon: '⏱', main: '2 min', sub: 'Quick' },
                { icon: '🔒', main: '100% Free', sub: 'No sign-up' },
                { icon: '🛡', main: 'Private', sub: 'No data stored' },
              ].map(item => (
                <div key={item.main} className="flex items-center gap-2">
                  <span className="text-base">{item.icon}</span>
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{item.main}</p>
                    <p className="text-xs text-gray-400">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <button
                onClick={goNext}
                id="landing-start-btn"
                className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold py-3.5 px-7 rounded-2xl text-sm transition-colors shadow-md shadow-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 flex items-center gap-2"
              >
                Start calculation
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
              <button
                onClick={goNext}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors px-2 py-1"
              >
                <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
                </svg>
                See how it works
              </button>
            </div>

            <p className="mt-4 text-xs text-gray-400">
              Built for salaried individuals only · FY 2025-26
            </p>
          </div>

          {/* Right column — mock result card */}
          <div className="relative">
            {/* Soft glow */}
            <div className="absolute inset-0 bg-indigo-100 rounded-3xl blur-3xl opacity-40 scale-95 translate-y-4" />
            {/* Card */}
            <div className="relative bg-white rounded-3xl shadow-xl shadow-gray-200/80 border border-gray-100 p-6 sm:p-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-bold text-gray-900">Your Tax Summary</span>
                <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-2 py-1">FY 2025-26</span>
              </div>

              {/* Savings highlight */}
              <div className="bg-green-50 border border-green-100 rounded-2xl p-4 mb-4 text-center">
                <p className="text-xs text-green-600 font-medium mb-1">You Save</p>
                <p className="text-3xl font-black text-green-700">₹18,540</p>
                <p className="text-xs text-green-500 mt-1">by choosing the right regime</p>
              </div>

              {/* Side-by-side regime cards */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-indigo-600 rounded-xl p-3 text-white text-center">
                  <p className="text-[10px] font-semibold text-indigo-200 mb-1">NEW REGIME ✓</p>
                  <p className="text-lg font-black">₹46,800</p>
                  <p className="text-[10px] text-indigo-300 mt-0.5">Total tax</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center border border-gray-200">
                  <p className="text-[10px] font-semibold text-gray-400 mb-1">OLD REGIME</p>
                  <p className="text-lg font-black text-gray-600">₹65,340</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Total tax</p>
                </div>
              </div>

              {/* TDS status */}
              <div className="bg-blue-50 rounded-xl p-3 flex items-center gap-2.5">
                <svg className="w-4 h-4 text-blue-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <div>
                  <p className="text-xs font-semibold text-blue-800">Tax Refund Expected</p>
                  <p className="text-xs text-blue-600">₹8,200 will be refunded</p>
                </div>
              </div>

              {/* Privacy note */}
              <p className="text-[10px] text-gray-400 text-center mt-4">
                🔒 Sample output — your actual result may vary
              </p>
            </div>
          </div>
        </div>

        {/* ── Feature cards ── */}
        <div className="mt-24 lg:mt-28">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              Everything you need, nothing you don't
            </h2>
            <p className="text-gray-500 text-sm max-w-md mx-auto">
              Designed for salaried Indians. No jargon. No CA degree required.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { emoji: '⚖️', title: 'Old vs New Regime', desc: 'Side-by-side comparison of both tax regimes with exact numbers for your salary.' },
              { emoji: '💰', title: 'Exact Amount You Save', desc: 'No vague estimates. See precisely how many rupees you save by choosing the right regime.' },
              { emoji: '🧾', title: 'Refund or Tax Due', desc: 'Know if your employer has deducted the right amount of TDS and what to expect.' },
              { emoji: '📖', title: 'Plain English, No CA Jargon', desc: 'We explain every deduction in simple terms. You\'ll know exactly why the number is what it is.' },
            ].map(card => (
              <div key={card.title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                <div className="text-2xl mb-3">{card.emoji}</div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">{card.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Bottom trust strip ── */}
        <div className="mt-16 flex flex-wrap justify-center gap-6 text-xs text-gray-400">
          {['No login required', 'No data stored anywhere', '100% client-side', 'FY 2025-26 rules'].map(t => (
            <span key={t} className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              {t}
            </span>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-6 text-center text-xs text-gray-300">
        TaxClarity · Salaried individuals only · FY 2025-26 · No data saved
      </footer>

    </div>
  )
}
