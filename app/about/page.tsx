import type { Metadata } from 'next'
import Link from 'next/link'
import EnablePageScroll from '@/components/EnablePageScroll'
import { AboutDemoFan } from '@/components/AboutDemoFan'
import { AboutFan } from '@/components/AboutFan'
import { StaticFan } from '@/components/StaticFan'

export const metadata: Metadata = {
  title: 'About | Hide Zero Cards',
  description:
    'Hide Zero Cards is a free place-value tool for elementary classrooms. Roll a number, hide the zeros, and let students explore how numbers are built.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About | Hide Zero Cards',
    description:
      'Hide Zero Cards is a free place-value tool for elementary classrooms. Roll a number, hide the zeros, and let students explore how numbers are built.',
    url: '/about',
    siteName: 'Hide Zero Cards',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 493,
        height: 506,
        alt: 'Hide Zero Cards - Place Value Teaching Tool',
        type: 'image/png',
      },
    ],
  },
}

const baloo = { fontFamily: 'var(--font-baloo), system-ui, sans-serif' } as const

const FAN_3743 = [
  { firstDigit: 3, placeValue: 1000 },
  { firstDigit: 7, placeValue: 100 },
  { firstDigit: 4, placeValue: 10 },
  { firstDigit: 3, placeValue: 1 },
]

const FAN_2609 = [
  { firstDigit: 2, placeValue: 1000 },
  { firstDigit: 6, placeValue: 100 },
  { firstDigit: 0, placeValue: 10 },
  { firstDigit: 9, placeValue: 1 },
]

const STEPS = [
  {
    title: 'Roll or type a number',
    body: 'Roll a random number, pick a range, or type your own. The number fans out as place-value cards across the screen.',
    fan: <AboutFan cards={FAN_3743} fontSize="clamp(26px, 7vw, 34px)" />,
  },
  {
    title: 'Hide the zeros',
    body: 'One tap hides every zero card in place, so students focus on what each digit is worth.',
    fan: <AboutFan cards={FAN_2609} fontSize="clamp(26px, 7vw, 34px)" hideZeros />,
  },
  {
    title: 'Drag to explore',
    body: 'Pull any card out to reveal its full value. 3,000 slides out from behind the 3. Mix scatters the cards for a rebuilding activity.',
    fan: <AboutFan cards={FAN_3743} fontSize="clamp(26px, 7vw, 34px)" pulledIndex={0} />,
  },
]

const FEATURES = [
  {
    title: 'Hide and show zeros',
    body: 'Zero cards hide in place without shifting the fan, so the layout never jumps.',
  },
  {
    title: 'Random number ranges',
    body: 'Roll numbers up to 100 or up to a billion, tuned to the level you are teaching.',
  },
  {
    title: 'Ways to write it',
    body: 'Word form, expanded form, and unit form open in a panel for reading and writing practice.',
  },
  {
    title: 'Mix and rebuild',
    body: 'Scatter the cards, then have students drag them back into place value order.',
  },
  {
    title: 'Dark mode',
    body: 'A warm dark theme for projectors and smartboards in dim classrooms.',
  },
  {
    title: 'No login, no ads',
    body: 'Free for classrooms. Nothing to install, no accounts, nothing tracking students.',
  },
]

function OpenToolButton() {
  return (
    <Link
      href="/"
      className="inline-flex h-[64px] cursor-pointer items-center gap-2 rounded-full border-2 border-[#8F3520] bg-[#C14E33] px-[28px] text-[18px] font-semibold text-white shadow-[0_4px_0_rgba(43,33,24,0.25)] transition-all hover:-translate-y-px hover:bg-[#a83f28] active:translate-y-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C14E33]"
      style={baloo}
      title="Open the Hide Zero Cards tool"
    >
      Open the tool
    </Link>
  )
}

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-24 px-4 pb-24 pt-10 md:space-y-32 md:px-8 md:pt-16">
      <EnablePageScroll />

      {/* Hero: headline wins, one dark button, then the real fan to try. */}
      <div className="space-y-5 text-center">
        <p
          className="text-xs font-bold uppercase tracking-[0.22em] text-[#C14E33] dark:text-[#E8836B] md:text-sm"
          style={baloo}
        >
          A place-value tool for elementary classrooms
        </p>
        <h1
          className="text-[56px] font-bold leading-[0.95] tracking-tight text-[#2B2118] dark:text-[#FFF6EC] md:text-[88px]"
          style={baloo}
        >
          Hide Zero Cards
        </h1>
        <p className="mx-auto max-w-xl text-base leading-relaxed text-[#6B5D4F] dark:text-[#C9BBA8] md:text-lg">
          The digital version of place-value arrow cards, without the printing, cutting, and lost pieces. Build any
          number as a fan of cards, hide the zeros with one tap, and let students pull cards apart to see what each
          digit is really worth.
        </p>
        <div className="pt-2">
          <OpenToolButton />
        </div>
        <div className="pt-6">
          <AboutDemoFan />
        </div>
      </div>

      {/* How it works: each step shows its real fan state, no boxes. */}
      <section aria-labelledby="how-it-works" className="space-y-12">
        <h2
          id="how-it-works"
          className="text-3xl font-bold tracking-tight text-[#2B2118] dark:text-[#FFF6EC] md:text-4xl"
          style={baloo}
        >
          How it works
        </h2>
        <div className="grid gap-14 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, i) => (
            <div key={step.title} className="space-y-4">
              <div className="flex h-[150px] items-start justify-center md:h-[160px]">{step.fan}</div>
              <p
                className="text-xs font-bold uppercase tracking-[0.22em] text-[#C14E33] dark:text-[#E8836B]"
                style={baloo}
              >
                Step {i + 1}
              </p>
              <h3 className="text-xl font-bold text-[#2B2118] dark:text-[#FFF6EC]" style={baloo}>
                {step.title}
              </h3>
              <p className="leading-relaxed text-[#6B5D4F] dark:text-[#C9BBA8]">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why hide zeros: quiet, de-boxed. */}
      <section aria-labelledby="why-hide-zeros" className="grid gap-6 md:grid-cols-[1fr_1.6fr] md:gap-12">
        <h2
          id="why-hide-zeros"
          className="text-3xl font-bold tracking-tight text-[#2B2118] dark:text-[#FFF6EC] md:text-4xl"
          style={baloo}
        >
          Why hide the zeros?
        </h2>
        <p className="text-lg leading-relaxed text-[#6B5D4F] dark:text-[#C9BBA8]">
          Young students often read 3,743 as separate digits rather than as a sum of place values. Hiding the zeros
          strips the number down to 3, 7, 4, 3 so the class can talk about what each digit stands for. Then pulling the
          3 card out reveals 3,000, and the connection clicks: the 3 was three thousand all along. Zeros matter too: in
          405 the zero holds the tens place empty, and without it the number would read as 45.
        </p>
      </section>

      {/* Features: a quiet list with divider lines, not six boxes. */}
      <section aria-labelledby="features" className="space-y-12">
        <h2
          id="features"
          className="text-3xl font-bold tracking-tight text-[#2B2118] dark:text-[#FFF6EC] md:text-4xl"
          style={baloo}
        >
          Built for the classroom
        </h2>
        <ul className="divide-y divide-[#2B2118]/10 border-y border-[#2B2118]/10 dark:divide-[#5a4a3a]/40 dark:border-[#5a4a3a]/40">
          {FEATURES.map((feature) => (
            <li key={feature.title} className="grid gap-1 py-6 sm:grid-cols-[220px_1fr] sm:gap-8">
              <h3 className="text-lg font-bold text-[#2B2118] dark:text-[#FFF6EC]" style={baloo}>
                {feature.title}
              </h3>
              <p className="leading-relaxed text-[#6B5D4F] dark:text-[#C9BBA8]">{feature.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Who it is for */}
      <section aria-labelledby="who" className="grid gap-6 md:grid-cols-[1fr_1.6fr] md:gap-12">
        <h2
          id="who"
          className="text-3xl font-bold tracking-tight text-[#2B2118] dark:text-[#FFF6EC] md:text-4xl"
          style={baloo}
        >
          Who it is for
        </h2>
        <p className="text-lg leading-relaxed text-[#6B5D4F] dark:text-[#C9BBA8]">
          Hide Zero Cards is for elementary teachers and homeschool educators teaching place value, whether you follow a
          published curriculum or your own sequence. It works on projectors, smartboards, tablets, and Chromebooks.
          There is also a built-in teacher&apos;s guide in the app with activity ideas.
        </p>
      </section>

      {/* CTA: bookend, the fan returns so the page ends as it started. */}
      <div className="space-y-5 text-center">
        <StaticFan />
        <h2 className="text-4xl font-bold tracking-tight text-[#2B2118] dark:text-[#FFF6EC] md:text-5xl" style={baloo}>
          Ready for your next place-value lesson?
        </h2>
        <p className="mx-auto max-w-xl leading-relaxed text-[#6B5D4F] dark:text-[#C9BBA8]">
          Open the tool and roll your first number. Free for classrooms, no login, no ads.
        </p>
        <div className="pt-2">
          <OpenToolButton />
        </div>
      </div>
    </div>
  )
}
