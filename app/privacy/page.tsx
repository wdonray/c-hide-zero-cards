import type { Metadata } from 'next'
import Link from 'next/link'
import EnablePageScroll from '@/components/EnablePageScroll'

export const metadata: Metadata = {
  title: 'Privacy policy | Hide Zero Cards',
  description: 'How Hide Zero Cards collects, uses, and protects visitor information.',
  alternates: {
    canonical: '/privacy',
  },
}

const EFFECTIVE_DATE = 'January 1, 2027'
const CONTACT_EMAIL = 'donrayxwilliams@gmail.com'

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <h2
        id={id}
        className="text-xl font-bold tracking-tight text-[#2B2118] dark:text-[#FFF6EC]"
        style={{ fontFamily: 'var(--font-baloo), system-ui, sans-serif' }}
      >
        {title}
      </h2>
      <div className="space-y-3 text-[#6B5D4F] dark:text-[#C9BBA8] leading-relaxed">{children}</div>
    </section>
  )
}

export default function PrivacyPolicyPage() {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-8 pt-6 md:pt-8 pb-16 space-y-8">
      <EnablePageScroll />
      <div className="space-y-2">
        <div className="h-1.5 w-12 rounded-full bg-[#C14E33]" aria-hidden="true" />
        <h1
          className="text-3xl font-bold tracking-tight text-[#2B2118] dark:text-[#FFF6EC]"
          style={{ fontFamily: 'var(--font-baloo), system-ui, sans-serif' }}
        >
          Privacy policy
        </h1>
        <p className="text-[#6B5D4F] dark:text-[#C9BBA8]">Effective date: {EFFECTIVE_DATE}</p>
      </div>

      <div className="space-y-3 text-[#6B5D4F] dark:text-[#C9BBA8] leading-relaxed">
        <p>
          Hide Zero Cards (&ldquo;this site&rdquo;) is a free place-value tool run by Donray Williams. This policy
          explains what information is collected when you visit, why it is collected, and what choices you have. If you
          have questions about this policy, contact{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="underline coral-text hover:text-[#8F3520] dark:hover:text-[#FFD0C0]"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>

      <Section id="what-we-collect" title="What we collect">
        <p>This site collects a deliberately small amount of information:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong className="text-[#2B2118] dark:text-[#FFF6EC]">Anonymous visit statistics.</strong> Each page is
            counted once per browsing session, so reloading a page or opening it again in the same session does not add
            another count. A visitor is counted as a unique visitor only after they scroll. To count unique visitors
            without storing who they are, the server creates a one-way salted SHA-256 hash of your IP address combined
            with your browser&apos;s user agent string. The raw IP address is never stored, and the hash cannot be
            reversed to reveal it. A visitor who returns later produces the same hash, so repeat visits are counted
            once. Totals (page views and unique visitor counts) are shown publicly on the{' '}
            <Link href="/analytics" className="underline coral-text hover:text-[#8F3520] dark:hover:text-[#FFD0C0]">
              analytics page
            </Link>
            .
          </li>
          <li>
            <strong className="text-[#2B2118] dark:text-[#FFF6EC]">Error reports.</strong> When something breaks, the
            site sends an error report to Sentry, including the error message, a stack trace, and basic browser
            information. These reports help fix bugs. They are not used for tracking or advertising.
          </li>
          <li>
            <strong className="text-[#2B2118] dark:text-[#FFF6EC]">On-device preferences.</strong> Your browser stores a
            few small preferences on your device: your light or dark theme choice, whether the header is collapsed, and
            whether you have seen the first-time tip. This data stays on your device and is never sent to the server.
            Separately, session storage remembers which pages have already been counted in this browsing session, so
            each page is counted only once. That note is cleared when you close the tab.
          </li>
        </ul>
      </Section>

      <Section id="what-we-dont-collect" title="What we do not collect">
        <p>
          This site has no student accounts, no sign-in, and no sign-up. It does not ask for your name, email address,
          or any other personal details. It sets no cookies of its own and runs no advertising. The tool is free and
          takes no payments itself. The only way to pay anything is the optional &ldquo;Buy me a coffee&rdquo; link in
          the footer, which opens that company&apos;s website. Any payment happens there, under their privacy policy,
          and this site never sees your card details. There are no comments, contact forms, or user-generated content.
        </p>
      </Section>

      <Section id="why" title="Why we collect it">
        <ul className="list-disc pl-6 space-y-2">
          <li>Visit statistics show which pages people use, which guides future improvements.</li>
          <li>Error reports identify and fix bugs.</li>
          <li>On-device preferences remember your interface choices between visits.</li>
        </ul>
        <p>Information collected by this site is never sold, rented, or shared with advertisers or data brokers.</p>
      </Section>

      <Section id="retention" title="How long we keep it">
        <p>
          Page-view counts and visitor hashes are kept indefinitely so that long-term statistics remain accurate. Error
          reports are kept according to Sentry&apos;s retention settings. On-device preferences stay in your browser
          until you clear them, and the session note is cleared when you close the tab.
        </p>
      </Section>

      <Section id="third-parties" title="Third parties">
        <p>The site relies on a small number of service providers to operate:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong className="text-[#2B2118] dark:text-[#FFF6EC]">Amazon Web Services (US).</strong> Hosting and the
            database that stores visit statistics. Data is processed in the United States.
          </li>
          <li>
            <strong className="text-[#2B2118] dark:text-[#FFF6EC]">Sentry.</strong> Error reporting, as described above.
          </li>
          <li>
            <strong className="text-[#2B2118] dark:text-[#FFF6EC]">Buy Me a Coffee.</strong> Only if you click the
            &ldquo;Buy me a coffee&rdquo; link in the footer. That opens their website, and anything you do there,
            including any payment, is handled by them under their privacy policy.
          </li>
          <li>
            <strong className="text-[#2B2118] dark:text-[#FFF6EC]">GitHub.</strong> The version page loads the list of
            releases from GitHub, so your browser asks GitHub for that list when you open the page. Release links also
            take you to GitHub. What GitHub receives and keeps is covered by their privacy policy.
          </li>
        </ul>
      </Section>

      <Section id="your-rights" title="Your rights">
        <p>
          Depending on where you live, you may have the right to know what information is held about you, to correct it,
          or to request its deletion. Because visit statistics are stored only as anonymous hashes with no link to your
          identity, there is generally nothing to look up or delete. If you believe the site holds information about you
          and want to exercise a privacy right, contact{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="underline coral-text hover:text-[#8F3520] dark:hover:text-[#FFD0C0]"
          >
            {CONTACT_EMAIL}
          </a>{' '}
          and your request will be handled promptly.
        </p>
      </Section>

      <Section id="children" title="Children's privacy">
        <p>
          This site is a teaching tool made for teachers to use with their class. It is not directed at children under
          13. It does not knowingly collect personal information from children. Because the site has no accounts and
          asks for no personal details from anyone, there is no mechanism for a child to provide personal information
          here. If you are a parent or guardian and believe a child has provided personal information through this site,
          contact{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="underline coral-text hover:text-[#8F3520] dark:hover:text-[#FFD0C0]"
          >
            {CONTACT_EMAIL}
          </a>{' '}
          and it will be removed.
        </p>
      </Section>

      <Section id="changes" title="Changes to this policy">
        <p>
          This policy may be updated as the site changes. The effective date at the top will always reflect the current
          version. Continued use of the site after a change means you accept the updated policy.
        </p>
      </Section>
    </div>
  )
}
