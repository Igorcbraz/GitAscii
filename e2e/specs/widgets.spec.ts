import { expect, test } from '../fixtures/customFixture'

test.describe('GitAscii Widgets Directory E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/widgets')
  })

  test('shows the preview controls and recent widgets', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Test Live SVG Widgets with Any GitHub Username' })
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'Widgets from recent themed packs' })
    ).toBeVisible()
    expect(await page.locator('article').count()).toBeGreaterThan(0)
  })

  test('updates the markdown and loads only the requested widget preview', async ({ page }) => {
    const previews: URL[] = []
    await page.route(/\/api\/[^/?]+\?preset=1/, async (route) => {
      previews.push(new URL(route.request().url()))
      await route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="5" height="5"><path d="M0 0h5v5H0z"/></svg>',
      })
    })

    await page.getByRole('textbox', { name: 'GitHub username' }).fill('special-developer')
    await page.getByRole('button', { name: 'Use username' }).click()

    const card = page.locator('#widget-streak')
    await expect(card.locator('code')).toContainText('special-developer')
    await expect(page.locator('article img')).toHaveCount(0)
    await card.getByRole('button', { name: /Preview Contribution Streak Counter/ }).click()
    await expect(
      card.getByRole('img', { name: /Contribution Streak Counter preview/ })
    ).toBeVisible()
    expect(previews).toHaveLength(1)
    expect(previews[0].pathname).toBe('/api/special-developer')
    expect(previews[0].searchParams.get('widgets')).toBe('streak-stats')
  })

  test('shows a friendly error for an unavailable preview', async ({ page }) => {
    await page.route(/\/api\/[^/?]+\?preset=1/, (route) => route.fulfill({ status: 404 }))
    await page.getByRole('textbox', { name: 'GitHub username' }).fill('missing-profile')
    await page
      .locator('#widget-stats')
      .getByRole('button', { name: /Preview GitHub Live Stats Card/ })
      .click()
    await expect(page.locator('#widget-stats').getByRole('status')).toContainText(
      'Could not load this preview'
    )
  })

  test('opens the canonical widget in the personal editor', async ({ page }) => {
    await page.getByRole('textbox', { name: 'GitHub username' }).fill('octocat')
    await page
      .locator('#widget-ascii')
      .getByRole('button', { name: 'Edit in Visual Builder' })
      .click()
    await expect(page).toHaveURL(/\/octocat\?widget=ascii-art&source=widgets_gallery/)
  })

  test('confirms copying widget markdown', async ({ page }) => {
    await page.getByRole('textbox', { name: 'GitHub username' }).fill('@octocat')
    await page.locator('#widget-stats').getByRole('button', { name: 'Copy Markdown' }).click()
    await expect(page.getByText('Markdown copied', { exact: true })).toBeVisible()
    await expect(page.locator('#widget-stats code')).toContainText('/api/octocat?')
  })

  test('checks accessibility on the widgets page', async ({ checkAccessibility }) => {
    await checkAccessibility()
  })

  test('takes a widgets visual snapshot', async ({ page }) => {
    await page.waitForTimeout(500)
    await expect(page).toHaveScreenshot('widgets-page.png', {
      maxDiffPixelRatio: 0.1,
    })
  })
})
