import './globals.css'

import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'

import { ToastProvider } from '@/components/ui/toast'
import { APP_URL } from '@/constants'
import { StrobiRoot } from '@/features/mascot/components/StrobiRoot'
import { I18nProvider } from '@/i18n'
import { AutoAnalyticsTracker } from '@/lib/analytics'
import { ConsentControlledScripts } from '@/lib/analytics/ConsentControlledScripts'
import { WebVitalsReporter } from '@/lib/analytics/web-vitals'

const interTight = localFont({
  src: '../assets/fonts/inter-tight-latin.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-inter-tight-next',
})
const jetBrainsMono = localFont({
  src: '../assets/fonts/jetbrains-mono-latin.woff2',
  weight: '100 800',
  display: 'swap',
  variable: '--font-jetbrains-mono-next',
})

export const viewport: Viewport = {
  themeColor: '#c5ff4a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'GitAscii — GitHub Profile README & ASCII Generator',
    template: '%s | GitAscii',
  },
  description:
    'Create stunning custom GitHub Profile READMEs with live SVGs, ASCII art generator engine, and an interactive visual editor. Fast, free, and open source for developers.',
  keywords: [
    'GitHub profile README generator',
    'GitHub ASCII art generator',
    'GitHub stats widget',
    'GitHub profile templates',
    'Developer portfolio builder',
    'README.md editor online',
    'GitHub profile customization',
    'Open source GitHub profile maker',
    'Gerador de README GitHub',
    'Generador de perfil de GitHub',
    'Generative Engine Optimization',
    'Answer Engine Optimization',
  ],
  authors: [{ name: 'GitAscii Team', url: APP_URL }],
  creator: 'GitAscii',
  publisher: 'GitAscii',
  category: 'Developer Tools',
  classification: 'Software Development & Developer Tools',
  applicationName: 'GitAscii',
  openGraph: {
    title: 'GitAscii — GitHub Profile README & ASCII Generator',
    description:
      'Create stunning custom GitHub Profile READMEs with live SVGs, ASCII art generator engine, and an interactive visual editor. Fast, free, and open source for developers.',
    url: APP_URL,
    siteName: 'GitAscii',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${APP_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: 'GitAscii — GitHub Profile README & ASCII Generator',
        type: 'image/png',
      },
      {
        url: `${APP_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: 'GitAscii — GitHub Profile README & ASCII Generator (Dynamic)',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GitAscii — GitHub Profile README & ASCII Generator',
    description:
      'Create stunning custom GitHub Profile READMEs with live SVGs, ASCII art generator engine, and an interactive visual editor. Fast, free, and open source for developers.',
    images: [`${APP_URL}/og-image.png`],
    creator: '@git_ascii',
  },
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
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/manifest.webmanifest',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${interTight.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preload"
          href="/fonts/pt-serif-regular-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/pt-serif-italic-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://api.github.com" />
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              prerender: [
                {
                  where: {
                    or: ['/templates', '/widgets', '/guides', '/vs'].map((href_matches) => ({
                      href_matches,
                    })),
                  },
                  eagerness: 'moderate',
                },
              ],
            }),
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <I18nProvider>
          <ToastProvider>
            <AutoAnalyticsTracker>
              <WebVitalsReporter />
              <StrobiRoot>{children}</StrobiRoot>
            </AutoAnalyticsTracker>
          </ToastProvider>
        </I18nProvider>
        <ConsentControlledScripts />
      </body>
    </html>
  )
}
