import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'
import { getContent } from '../src/lib/content/source'
import { buildSitemapManifest } from '../src/lib/seo/sitemap-manifest'

const siteDir = fileURLToPath(new URL('..', import.meta.url))
const env = loadEnv(process.env.NODE_ENV ?? 'production', siteDir, '')
for (const [key, value] of Object.entries(env)) {
  if (process.env[key] === undefined) process.env[key] = value
}

if (process.argv.includes('--fixtures')) {
  process.env.CONTENT_SOURCE = 'fixtures'
}

const content = await getContent()
const manifest = buildSitemapManifest(content)
const outfile = resolve(siteDir, '.sitemap.json')
await writeFile(outfile, `${JSON.stringify(manifest, null, 2)}\n`)

console.log(
  `sitemap manifest: ${manifest.noindex.length} noindex paths, ${
    Object.keys(manifest.lastmod).length
  } lastmod dates`,
)
for (const path of manifest.noindex) {
  console.log(`  noindex ${path}`)
}
