'use client'

import Link from 'next/link'
import { Suspense, use } from 'react'

import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { APP_URL } from '@/constants'
import { ExploreCommunityGallery } from '@/features/explore/ExploreCommunityGallery'
import type { CommunityProfileItem } from '@/features/explore/getCommunityProfiles'
import { Footer } from '@/features/landing/components/Footer'
import Navbar from '@/features/landing/components/Navbar'
import { useI18n } from '@/i18n'

interface ExploreClientPageProps {
  profiles: CommunityProfileItem[] | Promise<CommunityProfileItem[]>
}

export default function ExploreClientPage({ profiles }: ExploreClientPageProps) {
  const { t } = useI18n()

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: APP_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Explore Community',
        item: `${APP_URL}/explore`,
      },
    ],
  }

  return (
    <main className="min-h-screen bg-carbon text-chalk font-inter-tight">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <Navbar />

      <div className="pt-20 md:pt-24 border-b border-graphite bg-void-black/80 backdrop-blur-md px-6 py-3">
        <div className="max-w-7xl mx-auto">
          <Breadcrumbs items={[{ label: t('explore.breadcrumb', 'Community Profiles Gallery') }]} />
        </div>
      </div>

      <section className="py-16 px-6 max-w-5xl mx-auto text-center">
        <span className="font-jetbrains-mono text-caption uppercase tracking-[0.22em] text-ash mb-4 block">
          {t('explore.subtitle', '[ COMMUNITY GALLERY & DEVELOPER DIRECTORY ]')}
        </span>
        <h1 className="font-pt-serif font-light text-4xl md:text-heading-lg leading-tight mb-6">
          {t('explore.title_part1', 'Explore Real')}{' '}
          <span className="italic text-signal-lime">
            {t('explore.title_part2', 'Developer Profiles')}
          </span>
        </h1>
        <p className="text-body text-bone max-w-2xl mx-auto leading-relaxed mb-8">
          {t(
            'explore.description',
            'Browse authentic developer profiles and custom GitHub README layouts configured with GitAscii. Inspect live SVG stats, themes, and ASCII banners generated directly from stored application data.'
          )}
        </p>
        <Link href="/" className="text-signal-lime underline underline-offset-4">
          GitHub README Generator
        </Link>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-20">
        <Suspense fallback={<div className="min-h-96 animate-pulse bg-onyx" aria-busy="true" />}>
          <Directory profiles={profiles} />
        </Suspense>
      </section>

      <Footer />
    </main>
  )
}

function Directory({ profiles: source }: ExploreClientPageProps) {
  const profiles = Array.isArray(source) ? source : use(source)
  const collectionLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Explore Community GitHub Profile Portfolios',
    description:
      'Directory of real developer profiles, GitHub READMEs, and ASCII portfolios created with GitAscii.',
    url: `${APP_URL}/explore`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: profiles.length,
      itemListElement: profiles.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `@${p.username}`,
        url: `${APP_URL}/${p.username}`,
      })),
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd).replace(/</g, '\\u003c') }}
      />
      <ExploreCommunityGallery initialProfiles={profiles} />
    </>
  )
}
