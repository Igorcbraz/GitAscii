import assert from 'node:assert/strict'
import { chromium } from 'playwright'

async function checkHover() {
  const browser = await chromium.launch({
    channel: process.env.THEME_BROWSER || (process.platform === 'win32' ? 'msedge' : undefined),
  })
  try {
    const page = await browser.newPage({
      viewport: { width: 1500, height: 960 },
      reducedMotion: 'no-preference',
    })
    await page.goto(process.argv[2] || 'http://localhost:3000/Igorcbraz', {
      waitUntil: 'domcontentloaded',
    })
    await page.getByTestId('add-widget-press-newspaper').waitFor()
    for (const text of ['Recusar', 'Pular Tour']) {
      const action = page.getByText(text, { exact: true }).first()
      if (
        await action.waitFor({ timeout: 5000 }).then(
          () => true,
          () => false
        )
      )
        await action.click()
    }
    for (const id of ['press-newspaper', 'airport-boarding-pass', 'nba-jersey']) {
      const button = page.getByTestId('add-widget-' + id)
      await button.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const rect = await button.boundingBox()
      assert(rect)
      const move = (fraction: number) =>
        page.mouse.move(rect.x + rect.width * fraction, rect.y + rect.height / 2, { steps: 5 })
      const state = () =>
        button.evaluate((el) => ({
          tracking: getComputedStyle(el.firstElementChild!).transform,
          loops: el
            .getAnimations({ subtree: true })
            .filter(
              (a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity
            ).length,
        }))
      await move(0.2)
      await page.waitForTimeout(950)
      const resting = await state()
      assert(resting.loops > 0, id + ' stopped after entry')
      await move(0.8)
      await page.waitForTimeout(450)
      assert.notEqual(resting.tracking, (await state()).tracking, id + ' did not track pointer')
      await page.mouse.move(850, 250)
      await page.waitForTimeout(850)
      assert.equal((await state()).loops, 0, id + ' kept moving after exit')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      // A static hover would also have zero loops. Sample the object itself,
      // including a midpoint, and verify the reverse transition on exit.
      const frame = () =>
        button.evaluate((el) => {
          const object = el.querySelector('[data-gesture]')!
          const style = getComputedStyle(object)
          const add = el.querySelector('svg.lucide-plus')!
          return {
            pose:
              object.getAttribute('data-gesture') === 'underline'
                ? style.strokeDashoffset
                : style.transform,
            plus: getComputedStyle(add).color,
            backdrop: getComputedStyle(el.firstElementChild!.firstElementChild!, '::before')
              .backgroundPosition,
          }
        })
      await page.waitForTimeout(350)
      const before = await frame()
      await move(0.5)
      await page.waitForTimeout(240)
      const mid = await frame()
      await page.waitForTimeout(950)
      const after = await frame()
      assert.notEqual(before.pose, mid.pose, id + ' missing local gesture')
      assert.notEqual(mid.pose, after.pose, id + ' instant hover')
      assert.equal(before.plus, after.plus, id + ' changed plus color')
      if (id === 'airport-boarding-pass')
        assert.notEqual(before.backdrop, after.backdrop, 'static ticket background')
      assert.equal((await state()).loops, 0, id + ' ignored reduced motion')
      await page.mouse.move(850, 250)
      await page.waitForTimeout(180)
      const returning = await frame()
      assert.notEqual(returning.pose, before.pose, id + ' instant exit')
      await page.waitForTimeout(1000)
      assert.equal((await frame()).pose, before.pose, id + ' did not return')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      console.log(id, 'OK')
    }
  } finally {
    await browser.close()
  }
}
void checkHover()
