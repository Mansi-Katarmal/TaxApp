/**
 * ProgressBar.jsx — Dot-based progress indicator
 * Props: { current, total, stepName }
 */
export default function ProgressBar({ current, total, stepName }) {
  return (
    <div className="flex items-center gap-3 w-full">
      {/* Left: step counter + step name */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs font-semibold text-gray-700">
          Step {current} of {total}
        </span>
        <span className="text-gray-300 hidden sm:inline">|</span>
        <span className="text-xs text-gray-500 truncate max-w-[160px] hidden sm:inline">
          {stepName}
        </span>
      </div>

      {/* Right: dot indicators */}
      <div className="flex items-center gap-1.5 flex-1 justify-end">
        {Array.from({ length: total }, (_, i) => {
          const idx = i + 1
          if (idx < current) {
            return (
              <span
                key={i}
                role="progressbar"
                aria-valuenow={100}
                aria-valuemin={0}
                aria-valuemax={100}
                className="w-2 h-2 rounded-full bg-indigo-600 transition-all duration-300"
              />
            )
          }
          if (idx === current) {
            return (
              <span
                key={i}
                role="progressbar"
                aria-valuenow={50}
                aria-valuemin={0}
                aria-valuemax={100}
                className="w-2 h-2 rounded-full bg-indigo-300 transition-all duration-300"
              />
            )
          }
          return (
            <span
              key={i}
              role="progressbar"
              aria-valuenow={0}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-1.5 h-1.5 rounded-full bg-gray-200"
            />
          )
        })}
      </div>
    </div>
  )
}
