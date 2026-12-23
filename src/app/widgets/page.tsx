'use client'

import Link from 'next/link'

import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { APP_URL, WIDGET_DOCS_MAP } from '@/constants'
import { widgetsList } from '@/data/widgetsData'
import { Footer } from '@/features/landing/components/Footer'
import Navbar from '@/features/landing/components/Navbar'
import { recentWidgets } from '@/features/widgets/galleryCatalog'
import { WidgetShowcase } from '@/features/widgets/WidgetShowcase'
import { useI18n } from '@/i18n'

export default function WidgetsPage() {
  const { t } = useI18n()

  const galleryWidgets = [...recentWidgets, ...widgetsList]
  const collectionLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'GitHub Profile README Widgets',
    description:
      'Preview live GitHub stats, contribution streaks, language charts and themed SVG widgets with your own GitHub data.',
    url: `${APP_URL}/widgets`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: galleryWidgets.length,
      itemListElement: galleryWidgets.map((w, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: w.name,
        description: w.description,
        url: Object.hasOwn(WIDGET_DOCS_MAP, w.id)
          ? `${APP_URL}/widgets/${w.id}`
          : `${APP_URL}/widgets#widget-${w.id}`,
      })),
    },
  }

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
        name: 'Widgets',
        item: `${APP_URL}/widgets`,
      },
    ],
  }

  return (
    <main className="min-h-screen bg-carbon text-chalk font-inter-tight">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c') }}
      />

      <Navbar />

      <div className="pt-20 md:pt-24 border-b border-graphite bg-void-black/80 backdrop-blur-md px-6 py-3">
        <div className="max-w-7xl mx-auto">
          <Breadcrumbs items={[{ label: t('widgets.breadcrumb', 'Dynamic Widgets Showcase') }]} />
        </div>
      </div>

      <section className="py-10 md:py-12 px-6 max-w-5xl mx-auto text-center">
        <h1 className="font-pt-serif font-light text-4xl md:text-heading-lg leading-tight mb-4">
          {t('widgets.h1_prefix', 'Dynamic GitHub')}{' '}
          <span className="italic text-signal-lime">
            {t('widgets.h1_highlight', 'Profile Widgets')}
          </span>
        </h1>
        <p className="text-body text-bone max-w-2xl mx-auto leading-relaxed">
          {t(
            'gallery.widgets_intro',
            'Preview live GitHub stats, contribution streaks, language charts and themed SVG widgets with your own GitHub data.'
          )}
        </p>
        <Link
          href="/templates"
          className="mt-3 inline-block text-label font-medium text-signal-lime hover:underline"
        >
          {t('gallery.browse_templates', 'Browse full README templates')}{' '}
          <span aria-hidden="true">↗</span>
        </Link>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-20">
        <WidgetShowcase />
      </section>

      <Footer />
    </main>
  )
}
