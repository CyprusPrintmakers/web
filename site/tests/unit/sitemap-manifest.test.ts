import { describe, expect, it } from 'vitest'
import {
  createContentLoader,
  loadFixtures,
} from '../../src/lib/content/source'
import { buildSitemapManifest } from '../../src/lib/seo/sitemap-manifest'

const load = createContentLoader(loadFixtures)

describe('sitemap manifest', () => {
  it('excludes the noindex fixture pages and keeps the indexable pair', async () => {
    const manifest = buildSitemapManifest(await load())

    expect(manifest.noindex).toEqual(['/el/members/', '/el/privacy/'])
    expect(manifest.noindex.every(path => path.startsWith('/el/'))).toBe(true)
    expect(manifest.noindex).not.toContain('/members/')
    expect(manifest.noindex).not.toContain('/membership/')
  })

  it('only adds lastmod dates that exist in the content', async () => {
    const content = await load()
    const empty = buildSitemapManifest(content)

    expect(empty.lastmod['/privacy/']).toBe('2026-11-05')
    expect(Object.keys(empty.lastmod)).toEqual(['/privacy/'])

    content.home._updatedAt = '2026-01-01T00:00:00Z'
    content.about._updatedAt = '2026-01-02T00:00:00Z'
    content.contact._updatedAt = '2026-01-03T00:00:00Z'
    content.membership._updatedAt = '2026-01-04T00:00:00Z'
    content.projects[0]._updatedAt = '2026-01-05T00:00:00Z'
    content.news[0]._updatedAt = '2026-01-06T00:00:00Z'
    content.members[0]._updatedAt = '2026-01-07T00:00:00Z'
    content.committee[0]._updatedAt = '2026-01-08T00:00:00Z'

    const manifest = buildSitemapManifest(content)

    expect(manifest.lastmod['/']).toBe('2026-01-06T00:00:00Z')
    expect(manifest.lastmod['/el/']).toBe('2026-01-06T00:00:00Z')
    expect(manifest.lastmod['/about/']).toBe('2026-01-02T00:00:00Z')
    expect(manifest.lastmod['/el/about/']).toBe('2026-01-02T00:00:00Z')
    expect(manifest.lastmod['/contact/']).toBe('2026-01-03T00:00:00Z')
    expect(manifest.lastmod['/membership/']).toBe('2026-01-04T00:00:00Z')
    expect(manifest.lastmod['/members/']).toBe('2026-01-08T00:00:00Z')
    expect(manifest.lastmod['/projects/']).toBe('2026-01-05T00:00:00Z')
    expect(manifest.lastmod['/news/']).toBe('2026-01-06T00:00:00Z')
    expect(manifest.lastmod['/projects/printmaking-days-2019/']).toBe(
      '2026-01-05T00:00:00Z',
    )
    expect(manifest.lastmod['/news/printmaking-days-2026/']).toBe(
      '2026-01-06T00:00:00Z',
    )
    expect(manifest.lastmod['/el/projects/printmaking-days-2019/']).toBe(
      '2026-01-05T00:00:00Z',
    )
    expect(manifest.lastmod['/privacy/']).toBe('2026-11-05')
    expect(manifest.lastmod['/el/privacy/']).toBeUndefined()
    expect(manifest.lastmod['/el/members/']).toBeUndefined()
  })
})
