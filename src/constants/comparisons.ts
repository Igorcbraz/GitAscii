export interface CompetitorData {
  slug: string
  name: string
  title: string
  description: string
  summary: string
  prosGitAscii: string[]
  comparisonPoints: { feature: string; gitascii: string; competitor: string }[]
  faqs: { question: string; answer: string }[]
}

export const COMPETITORS_MAP: Record<string, CompetitorData> = {
  'readme-so': {
    slug: 'readme-so',
    name: 'Readme.so',
    title: 'GitAscii vs Readme.so — Feature & Performance Comparison',
    description:
      'In-depth comparison between GitAscii and Readme.so. Discover why GitAscii offers live SVG rendering, custom ASCII art engine, and dynamic profile stats.',
    summary:
      'While Readme.so is a popular section-based markdown builder, GitAscii provides live SVG rendering, dynamic stats widgets, an image-to-ASCII converter, and dark/light mode automatic theme adaptation.',
    prosGitAscii: [
      'Live SVG Widget Endpoints served on Cloudflare Workers with edge caching.',
      'Built-in Image-to-ASCII Art Converter Engine.',
      'Support for multiple named profiles per GitHub username.',
      'Automatic dark and light theme switching via HTML <picture> elements.',
    ],
    comparisonPoints: [
      {
        feature: 'Live Dynamic SVGs',
        gitascii: 'Yes (Auto-refreshing)',
        competitor: 'No (Static Markdown)',
      },
      { feature: 'ASCII Art Engine', gitascii: 'Yes (6+ Charsets)', competitor: 'No' },
      { feature: 'Visual Editor', gitascii: 'Drag & Drop Canvas', competitor: 'Section List' },
      {
        feature: 'Multi-Profile Support',
        gitascii: 'Unlimited Named Profiles',
        competitor: 'Single Layout',
      },
    ],
    faqs: [
      {
        question: 'Why choose GitAscii over Readme.so?',
        answer:
          'GitAscii goes beyond static markdown text by rendering live SVG stats, contribution streaks, and custom ASCII art banners that update automatically on GitHub.',
      },
    ],
  },
  gprm: {
    slug: 'gprm',
    name: 'GPRM (GitHub Profile README Maker)',
    title: 'GPRM vs GitAscii: GitHub Profile README Generators',
    description:
      'Compare GPRM and GitAscii for a GitHub profile README. See how Markdown sections, visual layouts, ASCII art and automatic updates work before you switch.',
    summary:
      'GPRM helps you assemble a Markdown profile from sections. GitAscii lets you place statistics, projects and ASCII art on a canvas. It publishes the layout as two SVGs that GitHub displays in light or dark mode.',
    prosGitAscii: [
      'Start from a public GitHub username and preview a layout before signing in.',
      'Move and resize widgets without editing Markdown tables.',
      'Keep the SVG files in your profile repository and refresh them with GitHub Actions.',
    ],
    comparisonPoints: [
      { feature: 'Editor', gitascii: 'Drag-and-drop canvas', competitor: 'Section forms' },
      { feature: 'Output', gitascii: 'README with themed SVGs', competitor: 'Markdown sections' },
      {
        feature: 'Layout changes',
        gitascii: 'Edit visually and republish',
        competitor: 'Edit the generated Markdown',
      },
    ],
    faqs: [
      {
        question: 'Can I keep my existing GPRM README?',
        answer:
          'Keep a copy of your current README.md before publishing. GitAscii builds a layout from your GitHub data and does not import GPRM Markdown. To keep your text, add it back around the generated picture element after publication.',
      },
    ],
  },
  'github-profile-readme-generator': {
    slug: 'github-profile-readme-generator',
    name: 'Generic Profile Generators',
    title: 'GitAscii vs Generic GitHub Profile Generators',
    description:
      'Compare GitAscii against static, generic GitHub profile generators. Learn why dynamic SVGs and ASCII art create higher-converting developer profiles.',
    summary:
      'Generic generators rely on static badges and uninspired forms. GitAscii offers real-time live SVG rendering, ASCII art, multi-profile layouts, and SEO/GEO structured metadata.',
    prosGitAscii: [
      'Live stats that automatically update as you commit code on GitHub.',
      'High-DPI vector rendering on dark and light themes.',
    ],
    comparisonPoints: [
      {
        feature: 'Live Data Updates',
        gitascii: 'Real-time via URL',
        competitor: 'Static Hardcoded',
      },
      { feature: 'Design Aesthetic', gitascii: 'Premium Modern UI', competitor: 'Basic Defaults' },
    ],
    faqs: [
      {
        question: 'What makes GitAscii different from basic generators?',
        answer:
          'GitAscii combines live SVG stats widgets, an ASCII art engine, theme templates, and multi-profile support in one free open-source platform.',
      },
    ],
  },
}

export interface ComparisonHubItem {
  slug: string
  titleKey: string
  defaultTitle: string
  summaryKey: string
  defaultSummary: string
}

export const COMPARISON_HUB_ITEMS: ComparisonHubItem[] = [
  {
    slug: 'readme-so',
    titleKey: 'vs.readme_so_title',
    defaultTitle: 'GitAscii vs Readme.so',
    summaryKey: 'vs.readme_so_summary',
    defaultSummary:
      'Compare GitAscii with Readme.so. Learn why GitAscii offers live SVG rendering, custom ASCII art engine, and multi-profile support.',
  },
  {
    slug: 'gprm',
    titleKey: 'vs.gprm_title',
    defaultTitle: 'GitAscii vs GPRM',
    summaryKey: 'vs.gprm_summary',
    defaultSummary:
      'Compare GitAscii with GitHub Profile README Maker (GPRM). Discover GitAscii visual drag-and-drop editor and 13+ modern themes.',
  },
  {
    slug: 'github-profile-readme-generator',
    titleKey: 'vs.generic_title',
    defaultTitle: 'GitAscii vs Generic Generators',
    summaryKey: 'vs.generic_summary',
    defaultSummary:
      'Compare GitAscii against static GitHub README generators. Live statistics, dark/light theme switching, and real-time SVG previews.',
  },
]
