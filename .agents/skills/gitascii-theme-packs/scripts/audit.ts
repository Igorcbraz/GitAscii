import { chromium } from 'playwright'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { THEME_PACKS, THEME_RENDERERS } from '../../../../src/features/widgets/themes'
import { getMockGitHubData } from '../../../../src/features/github/api/mockProfile'
import { createConfiguration } from '../../../../src/engine/core/TemplateRenderer'
import { renderSvg } from '../../../../src/engine/core/SVGEngine'
import type { WidgetInstance } from '../../../../src/engine/types'

async function audit() {
  const dir = process.argv[2] || 'scratch/theme-audit'
  await mkdir(dir, { recursive: true })
  const browser = await chromium.launch({
    channel: process.env.THEME_BROWSER || (process.platform === 'win32' ? 'msedge' : undefined),
  })
  try {
    const page = await browser.newPage()
    await page.route('**/*', (route) => route.abort())
    const failures: string[] = []
    const featured = [
      { id: 'press-newspaper', width: 640, height: 510 },
      { id: 'airport-boarding-pass', width: 768, height: 212 },
      { id: 'nba-jersey', width: 250, height: 310 },
    ]
    for (const pack of [...THEME_PACKS, ...featured]) {
      const single = 'width' in pack
      const template = single
        ? {
            globalStyles: { backgroundColor: '#181818' },
            widgets: [
              {
                instanceId: 'example',
                widgetId: pack.id,
                position: { x: 0, y: 0 },
                size: { width: pack.width, height: pack.height },
                visible: true,
                config: {},
              },
            ],
          }
        : JSON.parse(await readFile('src/data/templates/' + pack.id + '.json', 'utf8'))
      const widgets: WidgetInstance[] = template.widgets
      for (const entry of single ? [] : pack.entries) {
        if (!THEME_RENDERERS[entry.id]) failures.push('Missing renderer ' + entry.id)
      }
      for (const mode of ['normal', 'long']) {
        const data = getMockGitHubData(
          mode === 'long' ? 'very-long-contributor-name-987654321' : 'octocat'
        )
        data.user.avatar_url = ''
        if (mode === 'long') {
          Object.assign(data.user, {
            name: 'Alexandre & Joana Martins',
            followers: 9876543,
            bio: 'Engineering data & design systems for globally distributed engineering teams of thousands',
          })
          data.repos.forEach((repo) => {
            repo.name = 'internationalization-framework-2026'
          })
        }
        const height = Math.max(...widgets.map((w) => w.position.y + w.size.height)) + 16
        await page.setViewportSize({
          width: single ? pack.width : 800,
          height: single ? pack.height : height,
        })
        const parts = widgets.map((w) => {
          const draw = THEME_RENDERERS[w.widgetId as keyof typeof THEME_RENDERERS]
          if (!draw) throw Error(w.widgetId)
          return draw(w, data, template.globalStyles, true)
        })
        const config = createConfiguration(
          0,
          data.user.login,
          single ? 'y2k' : pack.id,
          'default',
          'Default',
          data
        )
        if (single) config.widgets = widgets
        const exported = renderSvg(config, data, { width: 800 })
        await writeFile(join(dir, pack.id + '-' + mode + '.svg'), exported)
        if (config.widgets.length !== widgets.length) failures.push('Registry mismatch ' + pack.id)
        const invalid = await page.evaluate(
          (parts) =>
            parts.map(
              (svg) =>
                new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')
                  ?.textContent
            ),
          [...parts, exported]
        )
        invalid.forEach((error, i) => {
          if (error) failures.push((widgets[i]?.widgetId ?? pack.id) + ' ' + error.slice(0, 180))
        })
        await page.setContent(
          `<body style="margin:0;background:${template.globalStyles.backgroundColor}"><svg width="800" height="${height}">${widgets.map((w, i) => `<g transform="translate(${w.position.x} ${w.position.y})">${parts[i]}</g>`).join('')}</svg>`
        )
        const overflow = await page.evaluate(() =>
          Array.from(document.querySelectorAll('body>svg>g>svg')).flatMap((svg) => {
            const box = svg.getBoundingClientRect()
            return Array.from(svg.querySelectorAll('text'))
              .filter((t) => {
                const a = t.getBoundingClientRect()
                return (
                  a.left < box.left - 1 ||
                  a.right > box.right + 1 ||
                  a.bottom > box.bottom + 1 ||
                  a.top < box.top - 1
                )
              })
              .map((t) => svg.id + ' ' + t.textContent)
          })
        )
        if (overflow.length) console.warn(mode, 'Inspect text bounds', overflow)
        await page.screenshot({ path: join(dir, pack.id + '-' + mode + '.png') })
      }
      console.log(pack.id, widgets.length)
    }
    if (failures.length) throw Error([...new Set(failures)].join('\n'))
  } finally {
    await browser.close()
  }
}
audit().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
