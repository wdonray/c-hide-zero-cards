import { Metadata } from 'next'
import { HomePageClient } from '@/components/HomePageClient'

// Title and description come from the root layout (app/site-metadata.ts is
// the single source), so the home page only sets its canonical URL.
export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
}

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">Hide Zero Cards</h1>
      <HomePageClient />
    </>
  )
}
