const baloo = { fontFamily: 'var(--font-baloo), system-ui, sans-serif' } as const
const strong = 'text-[#2B2118] dark:text-[#FFF6EC]'

const activities = [
  {
    heading: '1. Pull a card out',
    body: <>Type 3,743. Ask what the 3 is worth, then pull it out: 3,000. Do the same with the 7.</>,
  },
  {
    heading: '2. Hide the zero',
    body: (
      <>
        Type 405 and <strong className={strong}>Hide zeros</strong>. Why does it still read 405? What would 45 mean
        instead?
      </>
    ),
  },
  {
    heading: '3. Mix and rebuild',
    body: (
      <>
        <strong className={strong}>Mix</strong>, then rebuild the number in place-value order. Time it for a challenge.
      </>
    ),
  },
  {
    heading: '4. Roll and read',
    body: (
      <>
        <strong className={strong}>Roll</strong> in your range. Read the number aloud before pulling any card out. Raise
        the range as students get faster.
      </>
    ),
  },
  {
    heading: '5. Ways to write it',
    body: (
      <>
        Open <strong className={strong}>Ways to write it</strong>. Which form makes each digit&apos;s value easiest to
        see?
      </>
    ),
  },
]

export function ActivitiesSection() {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="font-bold text-lg text-[#2B2118] dark:text-[#FFF6EC] mb-3" style={baloo}>
          Activities
        </h3>
        <div className="space-y-5">
          {activities.map((activity) => (
            <div key={activity.heading} className="pl-4">
              <h4 className="font-semibold text-[#2B2118] dark:text-[#FFF6EC] mb-1" style={baloo}>
                {activity.heading}
              </h4>
              <p className="text-[#6B5D4F] dark:text-[#C9BBA8]">{activity.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-bold text-lg text-[#2B2118] dark:text-[#FFF6EC] mb-3" style={baloo}>
          In class
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-white dark:bg-[#1a1512] p-4 rounded-2xl border-2 border-[#2B2118]/10 dark:border-[#FFF6EC]/10">
            <h4 className="font-semibold text-[#2B2118] dark:text-[#FFF6EC] mb-2" style={baloo}>
              Whole class
            </h4>
            <p className="text-sm text-[#6B5D4F] dark:text-[#C9BBA8]">
              Project it on a smartboard and let students call out moves. Start with smaller numbers, then raise the
              range.
            </p>
          </div>
          <div className="bg-white dark:bg-[#1a1512] p-4 rounded-2xl border-2 border-[#2B2118]/10 dark:border-[#FFF6EC]/10">
            <h4 className="font-semibold text-[#2B2118] dark:text-[#FFF6EC] mb-2" style={baloo}>
              On their own
            </h4>
            <p className="text-sm text-[#6B5D4F] dark:text-[#C9BBA8]">
              Students work on tablets or Chromebooks. Ask them to explain their thinking, and{' '}
              <strong className={strong}>Clear</strong> between numbers.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
