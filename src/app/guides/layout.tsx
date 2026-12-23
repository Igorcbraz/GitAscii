import type { Metadata } from 'next'

import { APP_URL, EXTERNAL_LINKS } from '@/constants'

export const metadata: Metadata = {
  title: 'How to Create a GitHub Profile README',
  description:
    'Create a public username repository, choose a profile template and publish README.md. Learn where to put the file and how to check it on GitHub.',
  keywords: [
    'How to create GitHub profile README',
    'GitHub README markdown guide',
    'GitHub profile tips 2026',
    'GitHub badges tutorial',
    'GitHub dark mode picture tag',
    'Medium GitHub profile guide',
  ],
  alternates: {
    canonical: `${APP_URL}/guides`,
  },
  openGraph: {
    title: 'How to Create a GitHub Profile README | GitAscii',
    description: 'Set up your profile repository, choose a template and publish README.md.',
    url: `${APP_URL}/guides`,
    siteName: 'GitAscii',
    type: 'website',
    images: [
      {
        url: EXTERNAL_LINKS.DEFAULT_APP_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'How to Create a GitHub Profile README | GitAscii',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How to Create a GitHub Profile README | GitAscii',
    description: 'Set up your profile repository, choose a template and publish README.md.',
    images: [EXTERNAL_LINKS.DEFAULT_APP_OG_IMAGE],
  },
}

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
