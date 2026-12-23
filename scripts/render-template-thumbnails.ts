import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

import sharp from 'sharp'

import { renderSvg } from '../src/engine/core/SVGEngine'
import { createConfiguration, TEMPLATE_PRESETS } from '../src/engine/core/TemplateRenderer'
import { getMockGitHubData } from '../src/features/github/api/mockProfile'

// Render sample data offline. Public GitHub data is requested only for explicit previews.
async function main() {
  const directory = join(process.cwd(), 'public', 'template-previews')
  await mkdir(directory, { recursive: true })
  const data = getMockGitHubData('octocat')
  for (const slug of Object.keys(TEMPLATE_PRESETS)) {
    if (slug === 'blank') continue
    if (!/^[\w-]+$/.test(slug)) throw new Error('Invalid template ID')
    const config = createConfiguration(0, 'octocat', slug, 'default', 'Default', data)
    const svg = renderSvg(config, data, { width: 800 })
    await sharp(Buffer.from(svg))
      .resize({ width: 640, height: 450, fit: 'inside' })
      .webp({ quality: 84 })
      .toFile(join(directory, slug + '.webp'))
  }
}

void main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
