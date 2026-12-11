import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

test.describe('seo surface', () => {
  test('english pages carry canonical, hreflang and x-default', async ({ page }) => {
    await page.goto('/about')

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://cyprintmakers.com/about',
    )
    await expect(page.locator('link[hreflang="el"]')).toHaveCount(1)
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
      'href',
      /\/about$/,
    )
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1)
    const orgLd = await page.locator('script[type="application/ld+json"]').first().textContent()
    expect(orgLd).toContain('Organization')
  })

  test('greek pages point back at the english alternate', async ({ page }) => {
    await page.goto('/el/about')

    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', /\/about$/)
    await expect(page.locator('link[hreflang="el"]')).toHaveAttribute('href', /\/el\/about$/)
  })

  test('unknown paths get the 404 page with a greek link', async ({ page }) => {
    await page.goto('/nope')

    await expect(page.getByRole('heading')).toContainText('404')
    await expect(page.locator('article a[href="/el"]')).toBeVisible()
  })

  test('the built sitemap carries x-default and agrees with noindex pages', () => {
    // The sitemap and pages are build-time artefacts, so read the last build
    // output rather than the dev server.
    const xml = readFileSync(
      new URL('../../dist/client/sitemap-0.xml', import.meta.url),
      'utf8',
    )
    const index = readFileSync(
      new URL('../../dist/client/sitemap-index.xml', import.meta.url),
      'utf8',
    )
    const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1])
    const locs = new Set(
      blocks
        .map(block => block.match(/<loc>([^<]+)<\/loc>/)?.[1])
        .filter((loc): loc is string => Boolean(loc)),
    )

    expect(index).toContain('sitemap-0.xml')
    expect(locs.size).toBeGreaterThan(0)
    expect(xml).not.toContain('/404')
    expect(xml).not.toContain('/admin')
    expect(xml).not.toContain('/el/privacy/')
    expect(locs.has('https://cyprintmakers.com/privacy/')).toBe(true)
    expect(locs.has('https://cyprintmakers.com/el/privacy/')).toBe(false)

    for (const block of blocks) {
      const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1]
      expect(loc).toBeTruthy()

      const links = [...block.matchAll(/<xhtml:link\s+([^>]+?)\/?>/g)].map(match => {
        const attrs: Record<string, string> = {}
        for (const pair of match[1].matchAll(/([\w:-]+)="([^"]*)"/g)) {
          attrs[pair[1]] = pair[2]
        }
        return { lang: attrs.hreflang, href: attrs.href }
      })

      const english = links.find(link => link.lang === 'en-GB')
      const xDefault = links.find(link => link.lang === 'x-default')
      expect(english, `${loc} must carry en-GB`).toBeTruthy()
      expect(xDefault, `${loc} must carry x-default`).toBeTruthy()
      expect(xDefault?.href).toBe(english?.href)

      for (const link of links) {
        if (link.lang === 'el-CY') {
          expect(locs.has(link.href), `${loc} links to missing ${link.href}`).toBe(true)
        }
      }

      const path = new URL(loc!).pathname
      const page = readFileSync(
        new URL(`../../dist/client${path}index.html`, import.meta.url),
        'utf8',
      )
      expect(page, `${loc} must not be noindex`).not.toMatch(
        /<meta name="robots" content="[^"]*noindex/,
      )
    }

    const greekPrivacy = readFileSync(
      new URL('../../dist/client/el/privacy/index.html', import.meta.url),
      'utf8',
    )
    expect(greekPrivacy).toMatch(/<meta name="robots" content="noindex,nofollow"/)

    const admin = readFileSync(
      new URL('../../.vercel/output/static/admin/index.html', import.meta.url),
      'utf8',
    )
    expect(admin).toMatch(/<meta name="robots" content="noindex,nofollow"/)
  })

  test('robots.txt allows crawlers with a sitemap pointer outside staging', async ({
    request,
  }) => {
    const response = await request.get('/robots.txt')
    const body = await response.text()

    expect(body).toMatch(/User-agent: \*/)
    expect(body).toMatch(/Allow: \//)
    expect(body).toContain('Sitemap:')
  })

  test('the english members directory is indexable', async ({ page }) => {
    await page.goto('/members')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'index, follow',
    )
  })

  test('pages carry the approved meta descriptions in both locales', async ({ page }) => {
    const cases: Array<{ path: string; description: string }> = [
      {
        path: '/',
        description:
          'Cyprus Printmakers Association in Nicosia — member artists, workshops, exhibitions and a projects archive.',
      },
      {
        path: '/about',
        description:
          'The Cyprus Printmakers Association and its Model Printmaking Workshop in Nicosia: history, partners and committee.',
      },
      {
        path: '/members',
        description:
          'Explore the Cyprus Printmakers Association directory of printmakers based across Cyprus.',
      },
      {
        path: '/projects',
        description:
          'Explore Printmaking Days and other Cyprus Printmakers Association projects, workshops and exhibitions.',
      },
      {
        path: '/el/',
        description:
          'Ο Σύλλογος Χαρακτών Κύπρου στη Λευκωσία — μέλη, εργαστήρια, εκθέσεις και αρχείο έργων.',
      },
      {
        path: '/el/projects',
        description:
          'Δείτε τις Ημέρες Χαρακτικής και άλλα έργα, εργαστήρια και εκθέσεις του Συλλόγου Χαρακτών Κύπρου.',
      },
    ]

    for (const { path, description } of cases) {
      await page.goto(path)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        description,
      )
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
        'content',
        description,
      )
      expect(description).not.toMatch(/\b(19|20)\d\d\b/)
    }
  })

  test('indexable pages declare index and follow', async ({ page }) => {
    await page.goto('/about')

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'index, follow',
    )
  })

  test('serves a declared favicon', async ({ page, request }) => {
    await page.goto('/')

    const icons = page.locator('link[rel="icon"]')
    expect(await icons.count()).toBeGreaterThan(0)

    const href = await icons.first().getAttribute('href')
    expect(href).toBeTruthy()

    const response = await request.get(href!)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toMatch(
      /image\/(png|x-icon|vnd\.microsoft\.icon)/,
    )
  })

  test('news and project pages carry their JSON-LD types', async ({ page }) => {
    await page.goto('/news/printmaking-days-2026')
    const article = await page
      .locator('script[type="application/ld+json"]')
      .last()
      .textContent()
    expect(article).toContain('Article')

    await page.goto('/projects/printmaking-days-2019')
    const artwork = await page
      .locator('script[type="application/ld+json"]')
      .last()
      .textContent()
    expect(artwork).toContain('VisualArtwork')
  })
})
