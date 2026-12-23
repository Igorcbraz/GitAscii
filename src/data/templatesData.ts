import { RAW_TEMPLATES } from './templates'

const recentTemplateIds = [
  'wrapped',
  'mixtape-2004',
  'qualifying-session',
  'mineral-survey',
  'shrek',
  'y2k',
  'f1',
] as const

const cliIds = new Set(['native', 'hacker', 'ascii_native', 'mainframe'])
const minimalIds = new Set(['native_simple', 'minimal_luxe', 'bento_grid'])
const communityIds = new Set(['codeweb', 'dossier', 'native_advanced', 'andreicsantana'])

export interface TemplateItem {
  slug: string
  name: string
  description: string
  author?: string
  accent: string
  bg: string
  category: 'cli' | 'minimal' | 'themes' | 'pro'
  tags: string[]
  recent: boolean
}

const templates = new Map(RAW_TEMPLATES.map((template) => [template.id!, template]))
const sortedIds = [...new Set([...recentTemplateIds, ...templates.keys()])]

export const templateList: TemplateItem[] = sortedIds.flatMap((slug) => {
  const template = templates.get(slug)
  if (!template) return []

  const category = cliIds.has(slug)
    ? 'cli'
    : minimalIds.has(slug)
      ? 'minimal'
      : communityIds.has(slug)
        ? 'pro'
        : 'themes'

  return [
    {
      slug,
      name: template.name || slug,
      description: template.description || '',
      author: template.author,
      accent: template.globalStyles?.accentColor || '#c5ff4a',
      bg: template.globalStyles?.backgroundColor || '#060606',
      category,
      tags: [template.category, template.widgetCategory].filter((tag): tag is string =>
        Boolean(tag)
      ),
      recent: recentTemplateIds.some((id) => id === slug),
    },
  ]
})

export const languageStacks = [
  { slug: 'react', name: 'React.js', color: '#61dafb' },
  { slug: 'nextjs', name: 'Next.js', color: '#ffffff' },
  { slug: 'python', name: 'Python & AI', color: '#3776ab' },
  { slug: 'node', name: 'Node.js', color: '#339933' },
  { slug: 'go', name: 'Go (Golang)', color: '#00add8' },
  { slug: 'rust', name: 'Rust Systems', color: '#dea584' },
]
