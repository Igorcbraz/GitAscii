import { expect, test } from '@playwright/test'

const paths = {
  templates: {
    react: 'bento_grid',
    nextjs: 'minimal_luxe',
    python: 'native_advanced',
    node: 'hacker',
    go: 'mainframe',
    rust: 'native_simple',
  },
  widgets: {
    stats: 'stats',
    streak: 'streak-stats',
    languages: 'languages',
    ascii: 'ascii-art',
    stack: 'tech-stack',
  },
}

for (const [area, slugs] of Object.entries(paths)) {
  test(area + ' search results have usable Markdown and canonical links', async ({ request }) => {
    for (const [slug, id] of Object.entries(slugs)) {
      const path = '/' + area + '/' + slug
      const response = await request.get(path)
      expect(response.status(), path).toBe(200)
      const html = await response.text()
      expect(html).toContain('rel="canonical" href="https://gitascii.com' + path + '"')
      expect(html.match(/<h1[ >]/g)).toHaveLength(1)
      expect(html).not.toContain('GitAscii | GitAscii')
      expect(html).not.toContain('"@type":"SoftwareApplication"')
      expect(html).toContain('>GitHub README Generator</a>')
      expect(html).toContain(
        '/api/YOUR_USERNAME?preset=1&amp;template=' +
          (area === 'templates' ? id : 'blank&amp;widgets=' + id)
      )
    }
  })
}

for (const [path, query] of [
  ['/templates/python', 'template=native_advanced&source=templates_gallery'],
  ['/widgets/streak', 'widget=streak-stats&source=widgets_gallery'],
]) {
  test(path + ' opens the selected layout for the entered handle', async ({ page }) => {
    await page.goto(path)
    await page.getByRole('textbox', { name: 'GitHub username' }).fill('@octocat')
    await expect(page.locator('pre').first()).toContainText('/api/octocat?')
    await page.getByRole('button', { name: 'Open in Visual Editor' }).click()
    await expect(page).toHaveURL('/octocat?' + query)
  })
}

test('the profile setup guide explains how to publish', async ({ request }) => {
  const html = await (await request.get('/guides')).text()
  expect(html).toContain('octocat/octocat')
  expect(html).toContain('README.md')
  expect(html).toContain('How to create a GitHub profile README')
})
