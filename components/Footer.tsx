import Link from 'next/link'
import { BuyMeACoffeeButton } from '@/components/BuyMeACoffeeButton'
import { APP_FOOTER_ID } from '@/lib/scatterArea'
import { VERSION } from '@/lib/version'

const CURRENT_YEAR = new Date().getFullYear()

// Every footer item shares one style: 14px, normal weight, same color.
// Nothing, including the coffee link, is bigger or bolder than the rest.
const footerItemClass =
  'text-sm font-normal text-[#6B5D4F] dark:text-[#C9BBA8] transition-colors hover:text-[#2B2118] dark:hover:text-[#FFF6EC]'

export function Footer() {
  return (
    <footer
      id={APP_FOOTER_ID}
      className="w-full border-t border-[#E8DCC8] bg-white/80 dark:border-[#3a2f26] dark:bg-[#171310]/95 max-md:hidden"
      style={{ fontFamily: 'var(--font-baloo), system-ui, sans-serif' }}
    >
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-1 px-4 py-3">
        <p className={`${footerItemClass} max-md:hidden`}>Free for classrooms. No login, no ads.</p>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <a
            href="https://www.donray.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className={footerItemClass}
            title="Donray Williams - Personal Website"
          >
            donray.dev
          </a>
          <a
            href="https://www.linkedin.com/in/donrayxwilliams/"
            target="_blank"
            rel="noopener noreferrer"
            className={footerItemClass}
            title="Donray Williams - LinkedIn"
          >
            LinkedIn
          </a>
          <BuyMeACoffeeButton
            variant="ghost"
            size="sm"
            className={`${footerItemClass} h-auto px-0 has-[>svg]:px-0 hover:bg-transparent dark:hover:bg-transparent [&_svg]:animate-none`}
          />
          <span className={footerItemClass}>© {CURRENT_YEAR} Donray Williams</span>
          <Link href="/about" className={footerItemClass} title="What is Hide Zero Cards?">
            About
          </Link>
          <Link href="/analytics" className={footerItemClass} title="Public traffic statistics">
            Analytics
          </Link>
          <Link href="/privacy" className={footerItemClass} title="Privacy policy">
            Privacy
          </Link>
          <Link href="/terms" className={footerItemClass} title="Terms of use">
            Terms
          </Link>
          <Link href="/version" className={footerItemClass} title={`App version v${VERSION} and release history`}>
            Version
          </Link>
        </div>
      </div>
    </footer>
  )
}
