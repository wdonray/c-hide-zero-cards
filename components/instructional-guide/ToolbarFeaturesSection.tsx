import { CaretDown, DiceSix, ArrowClockwise, Shuffle, X, Eye, EyeSlash } from '@phosphor-icons/react'
import { Layers } from 'lucide-react'

const baloo = { fontFamily: 'var(--font-baloo), system-ui, sans-serif' } as const

function DemoPill({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#2B2118] dark:border-[#5a4a3a] bg-white dark:bg-[#1a1512] px-4 text-[14px] font-semibold text-[#2B2118] dark:text-[#FFF6EC] ${className}`}
      style={baloo}
    >
      {children}
    </span>
  )
}

function ControlRow({
  heading,
  pills,
  children,
}: {
  heading: string
  pills: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 pl-4">
      <div className="flex-1 min-w-56">
        <h4 className="font-semibold text-[#2B2118] dark:text-[#FFF6EC] mb-2" style={baloo}>
          {heading}
        </h4>
        <div className="text-[#6B5D4F] dark:text-[#C9BBA8] space-y-2">{children}</div>
      </div>
      <div className="flex flex-col gap-2 flex-shrink-0">{pills}</div>
    </div>
  )
}

const strong = 'text-[#2B2118] dark:text-[#FFF6EC]'

export function ToolbarFeaturesSection() {
  return (
    <section className="space-y-6">
      <h3 className="font-bold text-lg text-[#2B2118] dark:text-[#FFF6EC] mb-3" style={baloo}>
        Controls
      </h3>

      <div className="space-y-6">
        <ControlRow
          heading="Roll and range"
          pills={
            <div className="flex" role="group">
              <DemoPill className="rounded-r-none border-r-0">
                <DiceSix className="h-4 w-4" />
                Roll
              </DemoPill>
              <span
                className="inline-flex h-10 items-center gap-1 rounded-l-none rounded-r-full border-2 border-l-0 border-[#2B2118] dark:border-[#5a4a3a] bg-white dark:bg-[#1a1512] px-3 text-[14px] font-semibold text-[#2B2118] dark:text-[#FFF6EC]"
                style={baloo}
              >
                Range
                <CaretDown className="h-4 w-4" />
              </span>
            </div>
          }
        >
          <p>
            <strong className={strong}>Roll</strong> for a random number. Set the{' '}
            <strong className={strong}>Random number range</strong> to the largest roll you want: up to 100, 1,000,
            10,000, 100,000, 1,000,000, 10,000,000, 100,000,000, or 1,000,000,000.
          </p>
          <p>
            Turn on <strong className={strong}>Zero focus</strong> and every roll contains a zero, like 405.{' '}
            <strong className={strong}>Reset</strong> there returns the range to up to 1,000,000.
          </p>
        </ControlRow>

        <ControlRow
          heading="Hide zeros"
          pills={
            <>
              <DemoPill>
                <EyeSlash className="h-4 w-4 text-[#6B5D4F] dark:text-[#C9BBA8]" />
                Hide zeros
              </DemoPill>
              <DemoPill>
                <Eye className="h-4 w-4 text-[#6B5D4F] dark:text-[#C9BBA8]" />
                Show zeros
              </DemoPill>
            </>
          }
        >
          <p>
            <strong className={strong}>Hide zeros</strong> hides the zero cards in place. Nothing moves. In 405, the
            hidden tens card uncovers the 400 card, so it still reads 405.{' '}
            <strong className={strong}>Show zeros</strong> brings every card back.
          </p>
        </ControlRow>

        <ControlRow
          heading="Mix"
          pills={
            <DemoPill>
              <Shuffle className="h-4 w-4 text-[#2B2118] dark:text-[#FFF6EC]" />
              Mix
            </DemoPill>
          }
        >
          <p>
            <strong className={strong}>Mix</strong> scatters the cards. Students rebuild the number in place-value
            order.
          </p>
        </ControlRow>

        <ControlRow
          heading="Reset"
          pills={
            <DemoPill>
              <ArrowClockwise className="h-4 w-4 text-[#2B2118] dark:text-[#FFF6EC]" />
              Reset
            </DemoPill>
          }
        >
          <p>
            <strong className={strong}>Reset</strong> returns scattered cards to the fan.
          </p>
        </ControlRow>

        <ControlRow
          heading="Clear"
          pills={
            <DemoPill>
              <X className="h-4 w-4 text-[#C14E33]" />
              Clear
            </DemoPill>
          }
        >
          <p>
            <strong className={strong}>Clear</strong> removes the number so you can start again.
          </p>
        </ControlRow>

        <ControlRow
          heading="Ways to write it"
          pills={
            <DemoPill>
              <Layers className="h-4 w-4 text-[#2B2118] dark:text-[#FFF6EC]" />
              Ways to write it
            </DemoPill>
          }
        >
          <p>
            <strong className={strong}>Ways to write it</strong> shows standard form (2,345), word form (two thousand,
            three hundred forty-five), unit form (2 thousands, 3 hundreds, 4 tens, 5 ones), and expanded form (2,000 +
            300 + 40 + 5).
          </p>
        </ControlRow>
      </div>
    </section>
  )
}
