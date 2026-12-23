import { expect, test } from '../fixtures/customFixture'

test.describe('GitAscii Templates Showcase E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/templates')
  })

  test('shows recent themes, stack directory links and category filters', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Language & Framework Specific Templates' })
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'All Templates' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'GitHub Wrapped', exact: true })).toBeVisible()
    expect(await page.locator('article').count()).toBeGreaterThan(0)
  })

  test('filters templates by search query', async ({ page }) => {
    await page.getByRole('searchbox').fill('minimal')
    await expect(page.getByRole('heading', { name: 'Minimal Luxe' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'GitHub Wrapped', exact: true })).toHaveCount(0)
  })

  test('copies a template markdown snippet', async ({ page }) => {
    const card = page.locator('#template-wrapped')
    await card.getByRole('button', { name: 'Copy SVG Snippet' }).click()
    await expect(card.getByRole('button', { name: 'Copied Markdown' })).toBeVisible()
  })

  test('loads only the requested template preview', async ({ page }) => {
    const previews: URL[] = []
    await page.route(/\/api\/[^/?]+\?preset=1/, async (route) => {
      previews.push(new URL(route.request().url()))
      await route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="5" height="5"><path d="M0 0h5v5H0z"/></svg>',
      })
    })
    const username = page.getByRole('textbox', { name: 'GitHub username' })
    await username.fill('octocat')
    await page.getByRole('button', { name: 'Use username' }).click()
    expect(previews).toHaveLength(0)
    await expect(page.locator('#template-wrapped img')).toHaveAttribute(
      'src',
      '/template-previews/wrapped.webp'
    )

    const card = page.locator('#template-mixtape-2004')
    await card.getByRole('button', { name: 'Preview Mixtape 2004 with your GitHub data' }).click()
    await expect(card.getByRole('img', { name: /Mixtape 2004 preview/ })).toBeVisible()
    expect(previews).toHaveLength(1)
    expect(previews[0].pathname).toBe('/api/octocat')
    expect(previews[0].searchParams.get('template')).toBe('mixtape-2004')
  })

  test('opens the selected template in the personal editor', async ({ page }) => {
    await page.getByRole('textbox', { name: 'GitHub username' }).fill('octocat')
    await page
      .locator('#template-wrapped')
      .getByRole('button', { name: 'Use in Visual Editor' })
      .click()
    await expect(page).toHaveURL(/\/octocat\?template=wrapped&source=templates_gallery/)
  })

  test('checks templates accessibility', async ({ checkAccessibility }) => {
    await checkAccessibility()
  })

  test('takes a templates visual snapshot', async ({ page }) => {
    await page.waitForTimeout(500)
    await expect(page).toHaveScreenshot('templates-gallery.png', {
      maxDiffPixelRatio: 0.1,
    })
  })
})
