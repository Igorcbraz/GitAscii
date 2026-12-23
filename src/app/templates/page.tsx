'use client'

import Link from 'next/link'

import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { APP_URL } from '@/constants'
import { templateList } from '@/data/templatesData'
import { Footer } from '@/features/landing/components/Footer'
import Navbar from '@/features/landing/components/Navbar'
import { TemplateGallery } from '@/features/templates/TemplateGallery'
import { useI18n } from '@/i18n'

export default function TemplatesPage() {
  const { t } = useI18n()

  const collectionLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'GitHub Profile README Templates',
    description:
      'Preview GitHub profile README templates with your public GitHub data, then customize a layout or copy its SVG Markdown.',
    url: `${APP_URL}/templates`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: templateList.length,
      itemListElement: templateList.map((tpl, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: tpl.name,
        description: tpl.description,
        url: `${APP_URL}/templates#template-${tpl.slug}`,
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
        name: 'Templates',
        item: `${APP_URL}/templates`,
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
          <Breadcrumbs items={[{ label: t('templates.breadcrumb', 'Templates Marketplace') }]} />
        </div>
      </div>

      <section className="py-10 md:py-12 px-6 max-w-5xl mx-auto text-center">
        <h1 className="font-pt-serif font-light text-4xl md:text-heading-lg leading-tight mb-4">
          <span className="italic text-signal-lime">
            {t('gallery.templates_heading_start', 'GitHub Profile')}
          </span>{' '}
          {t('gallery.templates_heading_end', 'README Templates')}
        </h1>
        <p className="text-body text-bone max-w-2xl mx-auto leading-relaxed">
          {t(
            'gallery.templates_intro',
            'Preview GitHub profile README templates with your public GitHub data, then customize a layout or copy its SVG Markdown.'
          )}
        </p>
        <Link
          href="/widgets"
          className="mt-3 inline-block text-label font-medium text-signal-lime hover:underline"
        >
          {t('gallery.browse_widgets', 'Browse individual widgets')}{' '}
          <span aria-hidden="true">↗</span>
        </Link>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-20">
        <TemplateGallery />
      </section>

      <Footer />
    </main>
  )
}
