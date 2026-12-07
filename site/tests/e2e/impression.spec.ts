import { expect, test } from '@playwright/test'

test.describe('blind impression', () => {
  test('text links take a blind emboss on hover', async ({ page }) => {
    await page.goto('/contact')

    const link = page.locator('.contact__channels a').first()
    const before = await link.evaluate(element => getComputedStyle(element).textShadow)

    await link.hover()
    await expect
      .poll(() => link.evaluate(element => getComputedStyle(element).textShadow))
      .not.toBe(before)

    const shadow = await link.evaluate(element => getComputedStyle(element).textShadow)
    expect(shadow).not.toBe('none')
    expect(await link.evaluate(element => getComputedStyle(element).color)).toBe(
      'rgb(62, 62, 62)',
    )
  })

  test('separators use the irregular blind rule', async ({ page }) => {
    await page.goto('/contact')

    const column = page.locator('.contact__col').first()
    const mask = await column.evaluate(
      element => getComputedStyle(element, '::before').maskImage,
    )

    expect(mask).toContain('ink-rule.svg')
    expect(
      await column.evaluate(
        element => getComputedStyle(element, '::before').backgroundColor,
      ),
    ).toBe('rgba(0, 0, 0, 0.28)')
  })

  test('section rules are 4 px impressions', async ({ page }) => {
    await page.goto('/about')

    const rule = page.locator('.rule-blind').first()
    expect(await rule.evaluate(element => getComputedStyle(element).height)).toBe('4px')
    expect(
      await rule.evaluate(element => getComputedStyle(element, '::before').maskImage),
    ).toContain('ink-rule.svg')
  })
})
