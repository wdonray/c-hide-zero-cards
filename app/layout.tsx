import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Baloo_2 } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/Header'
import { Toolbar } from '@/components/Toolbar'
import { MobileActionBar } from '@/components/MobileActionBar'
import { Footer } from '@/components/Footer'
import { ThemeProvider } from '@/components/ThemeProvider'
import { HeaderProvider } from '@/lib/useHeaderContext'
import { HydrationCheck } from '@/components/HydrationCheck'
import { Toaster } from '@/components/ui/sonner'
import AnalyticsTracker from '@/components/AnalyticsTracker'
import { VersionReloadToast } from '@/components/VersionReloadToast'
import { ErrorToaster } from '@/components/ErrorToaster'
import { SITE_AUDIENCE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from './site-metadata'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const baloo2 = Baloo_2({
  variable: '--font-baloo',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  metadataBase: new URL('https://hidezerocards.org'),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: [
    'place value teaching',
    'math education tool',
    'third and fourth grade math',
    'interactive learning',
    'number cards',
    'elementary math',
    'teaching tool',
    'math manipulatives',
    'place-value cards',
    'educational technology',
  ],
  authors: [{ name: 'Donray Williams' }],
  creator: 'Donray Williams',
  publisher: SITE_NAME,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/logo.png', type: 'image/png', sizes: '493x506' },
    ],
    apple: [{ url: '/logo.png', sizes: '493x506', type: 'image/png' }],
    shortcut: '/favicon.ico',
  },
  manifest: '/manifest.json',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: 'website',
    locale: 'en_US',
    url: 'https://hidezerocards.org',
    siteName: SITE_NAME,
    images: [
      {
        url: '/logo.png',
        width: 493,
        height: 506,
        alt: SITE_TITLE,
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/logo.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Cover the full screen (including notch / home-indicator areas) so the
  // env(safe-area-inset-*) values below resolve; edge chrome then pads itself
  // clear of the unsafe areas instead of being letterboxed.
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: 'https://hidezerocards.org',
    logo: {
      '@type': 'ImageObject',
      url: 'https://hidezerocards.org/logo.png',
      width: 493,
      height: 506,
    },
    image: {
      '@type': 'ImageObject',
      url: 'https://hidezerocards.org/logo.png',
      width: 493,
      height: 506,
      alt: 'Hide Zero Cards logo',
    },
    founder: {
      '@type': 'Person',
      name: 'Donray Williams',
    },
    audience: SITE_AUDIENCE,
  }

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: 'https://hidezerocards.org',
    logo: {
      '@type': 'ImageObject',
      url: 'https://hidezerocards.org/logo.png',
      width: 493,
      height: 506,
    },
    image: {
      '@type': 'ImageObject',
      url: 'https://hidezerocards.org/logo.png',
      width: 493,
      height: 506,
      alt: 'Hide Zero Cards logo',
    },
    about: {
      '@type': 'Thing',
      name: 'Place value',
      description: 'What each digit in a number is worth, taught in grades 3 and 4',
    },
    audience: SITE_AUDIENCE,
  }

  const softwareApplicationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    applicationCategory: 'EducationalApplication',
    description: SITE_DESCRIPTION,
    url: 'https://hidezerocards.org',
    operatingSystem: 'Web Browser',
    permissions: 'Free to use',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    educationalUse: 'instruction',
    educationalLevel: 'Grades 3 and 4',
    learningResourceType: 'Interactive tool',
    typicalAgeRange: '8-10',
    audience: SITE_AUDIENCE,
  }

  return (
    <html lang="en" suppressHydrationWarning className="overflow-hidden">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <link rel="manifest" href="/manifest.json" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationJsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${baloo2.variable} antialiased bg-background max-md:flex max-md:min-h-dvh max-md:flex-col md:flex md:min-h-screen md:flex-col`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <HydrationCheck>
            <HeaderProvider>
              <Header />
              <Toolbar />
              <main className="container m-auto p-8 transition-all duration-300 md:flex-1 max-md:m-0 max-md:flex max-md:min-h-0 max-md:max-w-full max-md:flex-1 max-md:flex-col max-md:px-4 max-md:py-3">
                {children}
              </main>
              <Footer />
              <MobileActionBar />
            </HeaderProvider>
          </HydrationCheck>
          <Toaster position="bottom-center" richColors />
          <AnalyticsTracker />
          <VersionReloadToast />
          <ErrorToaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
