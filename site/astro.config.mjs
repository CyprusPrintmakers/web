import { defineConfig } from 'astro/config'
import vercel from '@astrojs/vercel'
import sitemap from '@astrojs/sitemap'
import react from '@astrojs/react'
import sanity from '@sanity/astro'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'

// Config runs before Astro loads .env into process.env, so read it explicitly.
const env = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '')

// The dev server's SSR runtime reads `process.env`, and Astro does not copy
// .env into it in dev (builds do). Without this, `npm run dev` silently falls
// back to the fixture content.
for (const [key, value] of Object.entries(env)) {
  if (process.env[key] === undefined) process.env[key] = value
}

// Shape of the build-time noindex/lastmod manifest:
// { noindex: string[], lastmod: Record<string, string> }

function readSitemapManifest() {
  const path = fileURLToPath(new URL('.sitemap.json', import.meta.url))
  if (!existsSync(path)) return { noindex: ['/el/privacy/'], lastmod: {} }
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return { noindex: ['/el/privacy/'], lastmod: {} }
  }
}

const sitemapManifest = readSitemapManifest()
const normalizePath = pathname =>
  pathname === '/' ? '/' : `${pathname.replace(/\/+$/, '')}/`
const noindexPaths = new Set(sitemapManifest.noindex.map(normalizePath))


const projectId = process.env.SANITY_PROJECT_ID ?? env.SANITY_PROJECT_ID
const dataset = process.env.SANITY_DATASET ?? env.SANITY_DATASET ?? 'production'
const siteUrl =
  process.env.PUBLIC_SITE_URL ?? env.PUBLIC_SITE_URL ?? 'https://cyprintmakers.com'

// Keep the embedded Studio for local HMR. Production serves the static
// Studio built by `scripts/build-studio.mjs`, which is what allows Sanity's
// auto-updates to load the Studio core from the CDN.
const dev =
  process.env.npm_lifecycle_event === 'dev' ||
  process.env.NODE_ENV === 'development'
const studioIntegrations = dev && projectId
  ? [
      react(),
      sanity({
        projectId,
        dataset,
        studioBasePath: '/admin',
        studioRouterHistory: 'hash',
      }),
    ]
  : []

export default defineConfig({
  devToolbar: { enabled: false },
  output: 'static',
  adapter: vercel(),
  site: siteUrl,
  // sanity.config.ts is bundled for the browser, where `process` does not
  // exist. Bake the public values in at build time instead.
  vite: {
    define: {
      'process.env.SANITY_PROJECT_ID': JSON.stringify(projectId ?? ''),
      'process.env.SANITY_DATASET': JSON.stringify(dataset),
      'process.env.PUBLIC_SITE_URL': JSON.stringify(siteUrl),
      'process.env.PUBLIC_SANITY_VISUAL_EDITING_ENABLED': JSON.stringify(
        process.env.PUBLIC_SANITY_VISUAL_EDITING_ENABLED ??
          env.PUBLIC_SANITY_VISUAL_EDITING_ENABLED ??
          'false',
      ),
    },
  },
  prefetch: { defaultStrategy: 'hover' },
  redirects: {
    '/support': '/membership',
    '/el/support': '/el/membership',
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'el'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en-GB', el: 'el-CY' } },
      filter: value => {
        const path = normalizePath(new URL(value).pathname)
        return (
          !path.startsWith('/admin') &&
          !path.startsWith('/preview') &&
          !path.startsWith('/404') &&
          !noindexPaths.has(path)
        )
      },
      serialize: item => {
        const path = normalizePath(new URL(item.url).pathname)
        const isGreek = path === '/el/' || path.startsWith('/el/')
        const links = (item.links ?? []).filter(
          link => !noindexPaths.has(normalizePath(new URL(link.url).pathname)),
        )
        const englishUrl =
          links.find(link => link.lang === 'en-GB')?.url ??
          (isGreek
            ? new URL(path === '/el/' ? '/' : path.slice('/el'.length), item.url).href
            : item.url)

        if (!links.some(link => link.lang === 'en-GB')) {
          links.push({ lang: 'en-GB', url: englishUrl })
        }
        if (isGreek && !links.some(link => link.lang === 'el-CY')) {
          links.push({ lang: 'el-CY', url: item.url })
        }
        if (!links.some(link => link.lang === 'x-default')) {
          links.push({ lang: 'x-default', url: englishUrl })
        }

        item.links = links
        const date = sitemapManifest.lastmod[path]
        if (date) item.lastmod = date
        return item
      },
    }),
    ...studioIntegrations,
  ],
})
