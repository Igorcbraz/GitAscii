import type { Metadata } from 'next'
import { Suspense } from 'react'

import KineticGrid from '@/components/ui/kinetic-grid'
import { APP_URL, EXTERNAL_LINKS, fetchLandingMetrics, LANDING_FAQS } from '@/constants'
import { DEFAULT_LANDING_METRICS, type LandingMetrics } from '@/constants/metrics'
import type { CommunityProfileItem } from '@/features/explore/getCommunityProfiles'
import { getLandingProfiles } from '@/features/explore/getCommunityProfiles'
import {
  DeferredCommunityProfiles,
  DeferredComparisonTable,
  DeferredEcosystemHub,
  DeferredFAQ,
  DeferredFinalCTA,
  DeferredFooter,
  DeferredInteractiveEditorDemo,
  DeferredTemplatesPreview,
  DeferredTractionBar,
  DeferredWidgetsShowcase,
} from '@/features/landing/components/DeferredLandingPreviews'
import Hero from '@/features/landing/components/Hero'
import { LandingBackgroundDecorations } from '@/features/landing/components/LandingBackgroundDecorations'
import { LandingMascotClient } from '@/features/landing/components/LandingMascotClient'
import Navbar from '@/features/landing/components/Navbar'
import { getRepoStars } from '@/services/repoStars'

const title = 'Free GitHub README Generator for Profiles | GitAscii'
const description =
  'Enter your GitHub username to build a profile README with ASCII art, stats, and pinned repos. Edit a template visually and publish via GitHub Actions.'

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: APP_URL,
  },
  openGraph: {
    title,
    description,
    siteName: 'GitAscii',
    type: 'website',
    url: APP_URL,
    images: [
      {
        url: EXTERNAL_LINKS.DEFAULT_APP_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'GitAscii GitHub profile ASCII art and README builder',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [EXTERNAL_LINKS.DEFAULT_APP_OG_IMAGE],
  },
}

const softwareLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'GitAscii',
  operatingSystem: 'Any',
  applicationCategory: 'DeveloperApplication',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  description:
    'GitHub README generator for profiles with a visual editor, ASCII art and SVG widgets refreshed by GitHub Actions.',
  url: APP_URL,
  author: {
    '@type': 'Organization',
    name: 'GitAscii',
    url: APP_URL,
  },
  featureList: [
    'Visual Drag-and-Drop Profile Editor',
    'Scheduled SVG updates with GitHub Actions',
    'Image-to-ASCII Art Converter Engine',
    'Customizable profile templates',
    'Dark & Light Mode Automatic Theme Switching',
    'Multiple Named Profiles per GitHub Account',
  ],
}

const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'GitAscii',
  url: APP_URL,
}

const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'GitAscii',
  url: APP_URL,
  logo: `${APP_URL}/icon-512.png`,
  sameAs: [EXTERNAL_LINKS.GITHUB_REPO],
}

export const revalidate = 3600

async function LandingTraction({ metricsPromise }: { metricsPromise: Promise<LandingMetrics> }) {
  return <DeferredTractionBar metrics={await metricsPromise} />
}

async function LandingCommunity({
  metricsPromise,
  profilesPromise,
}: {
  metricsPromise: Promise<LandingMetrics>
  profilesPromise: Promise<CommunityProfileItem[]>
}) {
  const [metrics, profiles] = await Promise.all([metricsPromise, profilesPromise])
  return (
    <DeferredCommunityProfiles profiles={profiles} usersCount={metrics.users} metrics={metrics} />
  )
}

async function LandingMetricsSections({
  metricsPromise,
}: {
  metricsPromise: Promise<LandingMetrics>
}) {
  const metrics = await metricsPromise
  return (
    <>
      <DeferredComparisonTable
        proCustomers={metrics.proCustomers}
        proUsernames={metrics.proUsernames}
      />
      <DeferredWidgetsShowcase count={metrics.widgets} />
      <DeferredEcosystemHub metrics={metrics} />
      <DeferredFAQ faqs={LANDING_FAQS} />
      <DeferredFinalCTA metrics={metrics} />
    </>
  )
}

export default async function LandingPage() {
  const metricsPromise = fetchLandingMetrics()
  const profilesPromise = getLandingProfiles().catch(() => [])
  const initialStars = await getRepoStars()

  return (
    <main className="min-h-screen relative bg-carbon">
      {[softwareLd, websiteLd, orgLd].map((entity) => (
        <script
          key={entity['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entity).replace(/</g, '\\u003c') }}
        />
      ))}
      <Navbar initialStars={initialStars} />
      <KineticGrid className="min-h-screen">
        <Hero />
      </KineticGrid>

      <div className="relative z-10 w-full bg-carbon">
        <LandingBackgroundDecorations />
        <div className="-mt-[clamp(80px,10vw,140px)]">
          <DeferredInteractiveEditorDemo defaultUsername="Igorcbraz" />
        </div>
        <Suspense fallback={<DeferredTractionBar />}>
          <LandingTraction metricsPromise={metricsPromise} />
        </Suspense>
        <Suspense fallback={<DeferredCommunityProfiles />}>
          <LandingCommunity metricsPromise={metricsPromise} profilesPromise={profilesPromise} />
        </Suspense>
        <DeferredTemplatesPreview count={DEFAULT_LANDING_METRICS.templates} />
        <Suspense fallback={<div className="min-h-96" aria-hidden="true" />}>
          <LandingMetricsSections metricsPromise={metricsPromise} />
        </Suspense>
        <DeferredFooter />
      </div>
      <LandingMascotClient />
    </main>
  )
}
