'use client'

import { ArrowRight, Check, Copy, Filter, Search } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { TechIcon } from '@/components/ui/TechIcon'
import { useToast } from '@/components/ui/toast'
import { APP_URL } from '@/constants'
import { languageStacks, type TemplateItem, templateList } from '@/data/templatesData'
import {
  GalleryPreview,
  gallerySvgPath,
  GalleryUsernameForm,
  useGalleryUsername,
} from '@/features/gallery/GalleryPreview'
import { useI18n } from '@/i18n'
import { analytics } from '@/lib/analytics'
import { copyToClipboard } from '@/utils/clipboard'

function TemplateLayout({ template, eager = false }: { template: TemplateItem; eager?: boolean }) {
  return (
    <div className="relative mb-2 h-52 overflow-hidden border border-graphite bg-void-black">
      <Image
        src={`/template-previews/${template.slug}.webp`}
        alt={template.name}
        width={640}
        height={360}
        loading={eager ? 'eager' : 'lazy'}
        unoptimized
        className="h-full w-full object-contain"
      />
    </div>
  )
}

export function TemplateGallery() {
  const { t } = useI18n()
  const router = useRouter()
  const account = useGalleryUsername()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)
  const [preview, setPreview] = useState<{ username: string; slug: string } | null>(null)
  const { success } = useToast()

  const search = searchQuery.trim().toLowerCase()
  const filteredTemplates = templateList.filter(
    (tpl) =>
      (activeCategory === 'all' || tpl.category === activeCategory) &&
      [tpl.name, tpl.slug, tpl.description, ...tpl.tags].some((value) =>
        value.toLowerCase().includes(search)
      )
  )

  const showPreview = (template: TemplateItem) => {
    const username = account.selectUsername()
    if (!username) return
    analytics.track('preview_template', {
      template: template.slug,
      category: template.category,
      source: 'templates_gallery',
    })
    setPreview({ username, slug: template.slug })
  }

  const editTemplate = (slug: string) => {
    const username = account.selectUsername()
    if (!username) return
    analytics.track('cta_clicked', { location: 'templates_gallery', destination: '/editor' })
    router.push(
      `/${encodeURIComponent(username)}?template=${encodeURIComponent(slug)}&source=templates_gallery`
    )
  }

  const handleCopyMarkdown = async (template: TemplateItem) => {
    const username = account.input.trim() ? account.selectUsername() : 'YOUR_USERNAME'
    if (!username) return
    const markdown = `![${template.name}](${APP_URL}${gallerySvgPath(username, { template: template.slug })})`
    if (await copyToClipboard(markdown)) {
      analytics.track('copy_markdown', { template: template.slug, format: 'markdown' })
      setCopiedSlug(template.slug)
      success(t('template_gallery.copied_markdown', 'Copied Markdown'))
      setTimeout(
        () => setCopiedSlug((current) => (current === template.slug ? null : current)),
        2000
      )
    }
  }

  return (
    <div className="w-full space-y-8">
      <GalleryUsernameForm
        account={account}
        title={t('gallery.template_preview_title', 'Preview templates with your GitHub profile')}
      />

      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-onyx border border-graphite p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="size-4 text-ash shrink-0 hidden sm:block ml-2" aria-hidden="true" />
          {[
            { id: 'all', label: t('template_gallery.categories.all', 'All Templates') },
            { id: 'themes', label: t('gallery.themed_templates', 'Themed packs') },
            { id: 'cli', label: t('template_gallery.categories.cli', 'CLI & Hacker') },
            { id: 'minimal', label: t('template_gallery.categories.minimal', 'Minimal') },
            { id: 'pro', label: t('template_gallery.categories.pro', 'Pro & Community') },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-2 text-label font-medium transition-colors ${
                activeCategory === cat.id
                  ? 'bg-signal-lime text-black'
                  : 'bg-carbon text-ash hover:text-white border border-graphite'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative md:min-w-56">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-ash"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label={t('template_gallery.search_placeholder', 'Search templates or tags')}
            placeholder={t('template_gallery.search_placeholder', 'Search templates or tags')}
            className="w-full bg-carbon border border-graphite pl-9 pr-4 py-2 text-note text-chalk placeholder-ash focus:border-signal-lime focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTemplates.map((template, index) => {
          const url =
            preview?.slug === template.slug && preview.username === account.username
              ? gallerySvgPath(preview.username, { template: template.slug })
              : undefined
          return (
            <article
              id={`template-${template.slug}`}
              key={template.slug}
              className="bg-onyx border border-graphite flex flex-col gap-4 p-5 hover:border-signal-lime/50 transition-colors"
            >
              <div>
                {template.recent && (
                  <p className="mb-1 text-caption font-medium text-signal-lime">
                    {t('gallery.recent_pack', 'Recent themed pack')}
                  </p>
                )}
                <h2 className="text-subheading font-medium text-chalk">{template.name}</h2>
                <p className="mt-1 text-note leading-relaxed text-bone">{template.description}</p>
                {template.author && (
                  <p className="mt-1 text-caption text-ash">
                    {t('gallery.template_author', 'By {name}', { name: template.author })}
                  </p>
                )}
              </div>
              <GalleryPreview
                name={template.name}
                url={url}
                onOpen={() => showPreview(template)}
                onClose={() => setPreview(null)}
                placeholder={<TemplateLayout template={template} eager={index < 3} />}
              />
              <div className="space-y-2 border-t border-graphite pt-4">
                <button
                  type="button"
                  onClick={() => editTemplate(template.slug)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-signal-lime text-black font-medium text-label py-2.5 transition-colors hover:brightness-110"
                >
                  {t('template_gallery.use_in_editor', 'Use in Visual Editor')}
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyMarkdown(template)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-carbon border border-graphite hover:border-signal-lime text-bone hover:text-white font-medium text-label py-2"
                >
                  {copiedSlug === template.slug ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )}
                  {copiedSlug === template.slug
                    ? t('template_gallery.copied_markdown', 'Copied Markdown')
                    : t('template_gallery.copy_snippet', 'Copy SVG Snippet')}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="bg-onyx border border-graphite p-12 text-center space-y-4">
          <p className="text-subheading text-chalk">
            {t('template_gallery.no_results', 'No templates matched your search filter.')}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('')
              setActiveCategory('all')
            }}
            className="px-6 py-2 bg-signal-lime text-black font-medium text-label"
          >
            {t('template_gallery.reset_filters', 'Reset Filters')}
          </button>
        </div>
      )}

      <section className="bg-onyx border border-graphite p-6">
        <h2 className="font-pt-serif font-light text-subheading text-chalk">
          {t('template_gallery.title', 'Language & Framework Specific Templates')}
        </h2>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {languageStacks.map((stack) => (
            <Link
              key={stack.slug}
              href={`/templates/${stack.slug}`}
              className="flex items-center gap-2.5 bg-carbon border border-graphite p-3 text-chalk hover:border-signal-lime hover:text-signal-lime transition-colors"
            >
              <TechIcon name={stack.slug} className="size-4 text-signal-lime shrink-0" />
              <span className="text-label font-medium">{stack.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
