import { expect, test } from '@playwright/test'

test('the generator and its main paths are available without JavaScript', async ({ request }) => {
  const response = await request.get('/')
  expect(response.status()).toBe(200)
  const html = await response.text()
  expect(html).toMatch(/<html[^>]+lang="en"/)
  expect(html.match(/<title>[^<]+<\/title>/g)).toEqual([
    '<title>Free GitHub README Generator for Profiles | GitAscii</title>',
  ])
  expect(html).toMatch(/<link[^>]+rel="canonical"[^>]+href="https:\/\/gitascii\.com\/?"/)
  expect(html).toContain('FREE GITHUB README GENERATOR')
  expect(html.match(/<h1[ >]/g)).toHaveLength(1)
  for (const path of ['/templates', '/widgets']) expect(html).toContain('href="' + path + '"')
  expect(html).toContain('username/username')
})

for (const locale of ['en-US', 'pt-BR']) {
  test.describe(locale, () => {
    test.use({
      locale,
      viewport: locale === 'pt-BR' ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    })
    test('shows the localized hero and opens a valid GitHub handle', async ({ page }) => {
      await page.route('**/api/auth/session*', (route) =>
        route.fulfill({ json: { session: null } })
      )
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      const input = page.locator('#hero-username-input')
      await expect(input).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        locale === 'pt-BR' ? 'pt-BR' : 'en'
      )
      await expect(page.locator('h1')).toHaveCSS('font-family', /PT Serif/i)
      await page.evaluate(() => document.fonts.ready.then(() => true))
      expect(
        await page.evaluate(() =>
          [...document.fonts].some(
            (font) => font.family.includes('GitAscii PT Serif') && font.status === 'loaded'
          )
        )
      ).toBe(true)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
      ).toBe(true)
      await input.fill('@octocat')
      await input.press('Enter')
      await expect(page).toHaveURL(/\/octocat\?source=hero$/)
    })
  })
}
