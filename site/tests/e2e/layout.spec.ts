import { expect, test } from '@playwright/test'
import { enterHome, openHomeMenu } from './helpers'

const englishNav = ['ABOUT', 'MEMBERS', 'PROJECTS', 'NEWS', 'CONTACT']

test.describe('layout', () => {
  test('serves the English frame with the primary navigation', async ({ page }) => {
    await page.goto('/')
    await enterHome(page)
    await openHomeMenu(page)

    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveCount(1)
    await expect(page.locator('#primary-nav .nav__link')).toHaveText(englishNav)
  })

  test('serves the Greek frame at /el', async ({ page }) => {
    await page.goto('/el')
    await enterHome(page)
    await openHomeMenu(page)

    await expect(page.locator('html')).toHaveAttribute('lang', 'el')
    await expect(page.locator('#primary-nav .nav__link').first()).toHaveText('ΣΧΕΤΙΚΑ')
    await expect(page.locator('link[rel="alternate"][hreflang="el"]')).toHaveAttribute('href', /\/el/)
  })

  test('the language switcher links to both equivalents', async ({ page }) => {
    await page.goto('/')
    await enterHome(page)
    await openHomeMenu(page)
    const switcher = page.getByRole('group', { name: 'Language' })

    await expect(switcher.getByRole('link', { name: 'EN' })).toHaveAttribute('href', '/')
    await expect(switcher.getByRole('link', { name: 'ΕΛ' })).toHaveAttribute('href', '/el')
  })

  test('desktop shows the one-row menu on home and inner pages', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.emulateMedia({ reducedMotion: 'reduce' })

    for (const path of ['/', '/about']) {
      await page.goto(path)
      await enterHome(page)

      await expect(page.locator('#primary-nav')).toBeVisible()
      await expect(page.locator('#primary-nav .nav__link')).toHaveCount(5)
      await expect(page.locator('[data-menu-toggle]')).toBeHidden()
    }
  })

  test('mobile uses the hamburger on home and inner pages', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })

    for (const path of ['/', '/about']) {
      await page.goto(path)
      await enterHome(page)

      const toggle = page.locator('[data-menu-toggle]')
      await expect(toggle).toBeVisible()
      await expect(page.locator('#primary-nav')).toBeHidden()

      await toggle.click()
      await expect(page.locator('#primary-nav')).toBeVisible()
      await expect(page.locator('#primary-nav .nav__link')).toHaveCount(5)
    }
  })

  test('the footer credits the designer and the developer', async ({ page }) => {
    await page.goto('/about')

    const footer = page.locator('footer')
    await expect(footer).toContainText(
      'Visual design by Melandinou Anastasia, melandin.com',
    )
    await expect(footer.getByRole('link', { name: 'melandin.com' })).toHaveAttribute(
      'href',
      'https://melandin.com',
    )
    await expect(footer.getByRole('link', { name: 'densetheory.cc' })).toHaveAttribute(
      'href',
      'https://densetheory.cc',
    )

    await page.goto('/el/about')
    await expect(footer).toContainText('Οπτικός σχεδιασμός από')
  })

  test('the footer rule is full-bleed beyond the 1514 px frame', async ({ page }) => {
    await page.setViewportSize({ width: 1728, height: 1000 })
    await page.goto('/about')

    const box = await page.locator('footer').evaluate(element => {
      const rect = element.getBoundingClientRect()
      return {
        left: rect.left,
        right: rect.right,
        viewport: document.documentElement.clientWidth,
      }
    })

    expect(box.left).toBe(0)
    expect(Math.abs(box.right - box.viewport)).toBeLessThanOrEqual(1)
  })

  test('no page overflows horizontally', async ({ page }) => {
    for (const width of [390, 1024, 1440, 1728]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/contact')

      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBeLessThanOrEqual(1)
    }
  })

  test('staging adds noindex but no footer badge', async ({ page }) => {
    test.skip(process.env.PUBLIC_STAGING !== 'true')

    await page.goto('/')
    await enterHome(page)

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await expect(page.getByText('STAGING — not the public site')).toHaveCount(0)
  })

  test('a public build has no staging marker', async ({ page }) => {
    test.skip(process.env.PUBLIC_STAGING === 'true')

    await page.goto('/')
    await enterHome(page)

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'index, follow',
    )
    await expect(page.getByText('STAGING — not the public site')).toHaveCount(0)
  })
})
