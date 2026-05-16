/**
 * ConfusedLink.jsx — Inline help link that opens the FAQ accordion
 * Props: { faqRef, label }
 */
export default function ConfusedLink({ faqRef, label = 'Not sure? See examples' }) {
  return (
    <button
      type="button"
      onClick={() => faqRef?.current?.openAndScroll()}
      className="inline-flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 underline decoration-dotted underline-offset-2 transition-colors"
    >
      {/* Question mark circle icon */}
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
      </svg>
      {label}
    </button>
  )
}
