import type { Metadata } from 'next'

import { APP_URL } from '@/constants'

const title = 'GitHub Profile README Templates'
const description =
  'Explore GitHub profile README templates for terminal, minimalist and themed layouts. Preview with your GitHub username, edit a template or copy its SVG.'

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${APP_URL}/templates`,
  },
  openGraph: {
    title: `${title} | GitAscii`,
    description,
    url: `${APP_URL}/templates`,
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

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
