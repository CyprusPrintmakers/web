import type { Content, NewsPost, Project } from '../content/types'
import { isFullyTranslated } from '../content/translation'
import { PRIVACY_EFFECTIVE_DATE } from '../privacy'

export type SitemapManifest = {
  noindex: string[]
  lastmod: Record<string, string>
}

/** Sitemap paths are directory URLs except the root. */
function page(path: string): string {
  return path === '/' ? '/' : `${path.replace(/\/+$/, '')}/`
}

function latest(...dates: Array<string | undefined>): string | undefined {
  return dates.filter((date): date is string => Boolean(date)).sort().at(-1)
}

function projectDate(project: Project): string {
  return project.dates?.start ?? String(project.year)
}

function featuredProject(content: Content): Project | undefined {
  return [...content.projects]
    .filter(project => project.featured)
    .sort((a, b) => projectDate(b).localeCompare(projectDate(a)))[0]
}

function featuredNews(content: Content): NewsPost | undefined {
  return [...content.news]
    .filter(post => post.featured)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0]
}

/**
 * The sitemap must agree with the `noindex` decision each page makes, and may
 * only carry lastmod dates that exist in the content. Keep both rules here so
 * the build-time filter and the pages cannot drift apart silently.
 */
export function buildSitemapManifest(content: Content): SitemapManifest {
  const noindex = new Set<string>()

  // The Greek privacy page currently carries the English policy.
  noindex.add(page('/el/privacy/'))

  if (!isFullyTranslated(content.about, 'aboutPage', 'el')) {
    noindex.add(page('/el/about/'))
  }
  if (!isFullyTranslated(content.membership, 'membershipPage', 'el')) {
    noindex.add(page('/el/membership/'))
  }
  if (content.members.some(member => !isFullyTranslated(member, 'member', 'el'))) {
    noindex.add(page('/el/members/'))
  }
  if (content.projects.some(project => !isFullyTranslated(project, 'project', 'el'))) {
    noindex.add(page('/el/projects/'))
  }
  for (const project of content.projects) {
    if (!isFullyTranslated(project, 'project', 'el')) {
      noindex.add(page(`/el/projects/${project.slug}/`))
    }
  }
  if (content.news.some(post => !isFullyTranslated(post, 'newsPost', 'el'))) {
    noindex.add(page('/el/news/'))
    const pages = Math.ceil(content.news.length / 10)
    for (let n = 2; n <= pages; n += 1) {
      noindex.add(page(`/el/news/page/${n}/`))
    }
  }
  for (const post of content.news) {
    if (!isFullyTranslated(post, 'newsPost', 'el')) {
      noindex.add(page(`/el/news/${post.slug}/`))
    }
  }

  const homeDate = latest(
    content.home._updatedAt,
    featuredProject(content)?._updatedAt,
    featuredNews(content)?._updatedAt,
  )
  const membersDate = latest(
    ...content.members.map(member => member._updatedAt),
    ...content.committee.map(member => member._updatedAt),
  )
  const projectsDate = latest(...content.projects.map(project => project._updatedAt))
  const newsDate = latest(...content.news.map(post => post._updatedAt))

  const dates: Record<string, string | undefined> = {
    '/': homeDate,
    '/el/': homeDate,
    '/about/': content.about._updatedAt,
    '/el/about/': content.about._updatedAt,
    '/contact/': content.contact._updatedAt,
    '/el/contact/': content.contact._updatedAt,
    '/members/': membersDate,
    '/el/members/': membersDate,
    '/membership/': content.membership._updatedAt,
    '/el/membership/': content.membership._updatedAt,
    '/news/': newsDate,
    '/el/news/': newsDate,
    '/projects/': projectsDate,
    '/el/projects/': projectsDate,
    '/privacy/': PRIVACY_EFFECTIVE_DATE,
  }

  for (const project of content.projects) {
    dates[`/projects/${project.slug}/`] = project._updatedAt
    dates[`/el/projects/${project.slug}/`] = project._updatedAt
  }

  for (const post of content.news) {
    dates[`/news/${post.slug}/`] = post._updatedAt
    dates[`/el/news/${post.slug}/`] = post._updatedAt
  }

  const newsPages = Math.ceil(content.news.length / 10)
  for (let n = 2; n <= newsPages; n += 1) {
    dates[`/news/page/${n}/`] = newsDate
    dates[`/el/news/page/${n}/`] = newsDate
  }

  return {
    noindex: [...noindex].sort(),
    lastmod: Object.fromEntries(
      Object.entries(dates).filter(
        ([path, date]) => Boolean(date) && !noindex.has(path),
      ),
    ) as Record<string, string>,
  }
}
