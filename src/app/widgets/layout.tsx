import type { Metadata } from 'next'

import { APP_URL } from '@/constants'

const title = 'GitHub Profile README Widgets & Live SVGs'
const description =
  'Preview GitHub stats, streak counters, top languages and themed SVG widgets with your GitHub username. Copy Markdown or customize each widget in GitAscii.'

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${APP_URL}/widgets`,
  },
  openGraph: {
    title: `${title} | GitAscii`,
    description,
    url: `${APP_URL}/widgets`,
    siteName: 'GitAscii',
    type: 'website',
    images: [{ url: `${APP_URL}/opengraph-image`, width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${title} | GitAscii`,
    description,
  },
}

export default function WidgetsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
