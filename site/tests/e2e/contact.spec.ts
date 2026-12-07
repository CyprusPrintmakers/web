import { expect, test } from '@playwright/test'

test.describe('contact', () => {
  test('english contact shows the address and a plain mailto link', async ({ page }) => {
    await page.goto('/contact')

    await expect(page.getByText('Agiou 7')).toBeVisible()
    await expect(
      page.getByRole('link', { name: /cyprintmakers@gmail.com/ }),
    ).toHaveAttribute('href', 'mailto:cyprintmakers@gmail.com')
    await expect(page.getByRole('link', { name: /0035799351153/ })).toHaveAttribute(
      'href',
      'tel:+35799351153',
    )

    const mapLink = page.locator('a[href*="maps.google"]')
    await expect(mapLink).toBeVisible()
    await expect(mapLink).toHaveAttribute('rel', 'noopener')
  })

  test('greek contact renders at /el/contact with the tel link', async ({ page }) => {
    await page.goto('/el/contact')

    await expect(page.locator('html')).toHaveAttribute('lang', 'el')
    await expect(page.getByRole('link', { name: /0035799351153/ })).toHaveAttribute(
      'href',
      'tel:+35799351153',
    )
    await expect(page.getByText('Agiou 7')).toBeVisible()
  })

  test('both locales host the contact form', async ({ page }) => {
    await page.goto('/contact')
    await expect(page.locator('form[action="/api/contact"]')).toHaveCount(1)
    await expect(page.locator('input[name="locale"]')).toHaveValue('en')

    await page.goto('/el/contact')
    await expect(page.locator('form[action="/api/contact"]')).toHaveCount(1)
    await expect(page.locator('input[name="locale"]')).toHaveValue('el')
  })

  test('the details are note-sized, labelled and ruled', async ({ page }) => {
    await page.goto('/contact')

    const columns = page.locator('.contact__col')
    await expect(columns).toHaveCount(3)

    for (let index = 0; index < 3; index += 1) {
      const column = columns.nth(index)
      await expect(column.locator('.contact__label')).toBeVisible()
      expect(
        await column.evaluate(
          element => getComputedStyle(element, '::before').maskImage,
        ),
      ).toContain('ink-rule.svg')
    }

    const sizes = await page
      .locator('.contact__grid .t-note')
      .evaluateAll(elements => elements.map(element => parseFloat(getComputedStyle(element).fontSize)))
    expect(sizes.length).toBeGreaterThanOrEqual(3)
    for (const size of sizes) expect(size).toBeLessThanOrEqual(20)
  })
})
