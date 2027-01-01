const baloo = { fontFamily: 'var(--font-baloo), system-ui, sans-serif' } as const

const steps = [
  <>
    <strong>Type a number</strong> (1 to 1,000,000,000), or <strong>Roll</strong> for a random one.
  </>,
  <>
    <strong>Ask what each digit is worth.</strong> Pull a card out to show its full value.
  </>,
  <>
    <strong>Hide zeros.</strong> Ask what changed, and what stayed the same.
  </>,
]

const periods = [
  { name: 'Ones period', shades: 'Red shades', dot: 'bg-red-500' },
  { name: 'Thousands period', shades: 'Yellow shades', dot: 'bg-amber-500' },
  { name: 'Millions period', shades: 'Green shades', dot: 'bg-emerald-500' },
  { name: 'Billions period', shades: 'Blue shades', dot: 'bg-blue-500' },
]

export function QuickStartSection() {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="font-bold text-lg text-[#2B2118] dark:text-[#FFF6EC] mb-3" style={baloo}>
          Quick start (2 minutes)
        </h3>
        <div className="bg-white dark:bg-[#1a1512] p-4 rounded-2xl space-y-3 border-2 border-[#2B2118]/10 dark:border-[#FFF6EC]/10">
          {steps.map((step, index) => (
            <div key={index} className="flex items-start gap-3">
              <div
                className="bg-[#C14E33] text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold mt-0.5 flex-shrink-0"
                style={baloo}
              >
                {index + 1}
              </div>
              <div className="min-w-0 text-[#2B2118] dark:text-[#FFF6EC]">{step}</div>
            </div>
          ))}
        </div>
        <p className="text-[#6B5D4F] dark:text-[#C9BBA8] leading-relaxed mt-3">
          Each card is one digit. Pull it out to see what that digit is worth.
        </p>
      </section>

      <section>
        <h3 className="font-bold text-lg text-[#2B2118] dark:text-[#FFF6EC] mb-3" style={baloo}>
          Card colors
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {periods.map((period) => (
            <div
              key={period.name}
              className="flex items-center gap-3 p-3 bg-white dark:bg-[#1a1512] rounded-2xl border-2 border-[#2B2118]/10 dark:border-[#FFF6EC]/10"
            >
              <div className={`w-4 h-4 ${period.dot} rounded-full flex-shrink-0`}></div>
              <div>
                <span className="font-semibold text-[#2B2118] dark:text-[#FFF6EC]">{period.name}</span>
                <div className="text-sm text-[#6B5D4F] dark:text-[#C9BBA8]">{period.shades}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
