import type { Metadata } from 'next'
import Link from 'next/link'
import EnablePageScroll from '@/components/EnablePageScroll'
import { StaticFan } from '@/components/StaticFan'

export const metadata: Metadata = {
  title: 'Page not found | Hide Zero Cards',
  description: 'That page does not exist. Open the Hide Zero Cards tool instead.',
}

const baloo = { fontFamily: 'var(--font-baloo), system-ui, sans-serif' } as const

/**
 * Branded 404. The info pages unmount the toolbar and mobile action bar by
 * pathname, but a 404 can arrive on any path, so this page carries a
 * data-not-found-page marker and globals.css hides the card chrome whenever
 * the marker is present. The header and footer stay, like the info pages.
 */
export default function NotFoundPage() {
  return (
    <div data-not-found-page className="mx-auto w-full max-w-2xl space-y-6 px-4 pb-24 pt-10 text-center md:pt-16">
      <EnablePageScroll />
      <StaticFan />
      <p className="text-xs font-bold uppercase tracking-[0.22em] coral-text md:text-sm" style={baloo}>
        Page not found
      </p>
      <h1 className="text-4xl font-bold tracking-tight text-[#2B2118] dark:text-[#FFF6EC] md:text-5xl" style={baloo}>
        We could not find that page
      </h1>
      <p className="mx-auto max-w-xl leading-relaxed text-[#6B5D4F] dark:text-[#C9BBA8]">
        The link may be old, or the address may have a typo. The tool itself is still here, and it is free to use.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2 print:hidden">
        <Link
          href="/"
          className="inline-flex h-[64px] cursor-pointer items-center gap-2 rounded-full border-2 border-[#8F3520] bg-[#C14E33] px-[28px] text-[18px] font-semibold text-white shadow-[0_4px_0_rgba(43,33,24,0.25)] transition-all hover:-translate-y-px hover:bg-[#a83f28] active:translate-y-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C14E33]"
          style={baloo}
          title="Open the Hide Zero Cards tool"
        >
          Open the tool
        </Link>
        <Link
          href="/about"
          className="inline-flex h-[64px] cursor-pointer items-center rounded-full px-[20px] text-[18px] font-semibold text-[#2B2118] underline decoration-2 underline-offset-4 transition-colors hover:text-[#8F3520] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C14E33] dark:text-[#FFF6EC] dark:hover:text-[#FFB09A]"
          style={baloo}
        >
          About Hide Zero Cards
        </Link>
      </div>
    </div>
  )
}
