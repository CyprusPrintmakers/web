# Search Console sitemap readiness — 2026-12-10

## Scope

Audit and fix the indexing surface for `https://cyprintmakers.com` so the owner can submit it to Google Search Console later. No Search Console account was created and no DNS records were changed.

## Live audit before the fix

- `GET /sitemap-index.xml` → 200, references `/sitemap-0.xml`.
- `GET /sitemap-0.xml` → 56 URLs, well-formed, **0 `x-default` links**, **0 `lastmod` values**.
- 24 of those 56 URLs returned `noindex,nofollow`:
  - `/el/privacy/` (Greek page carries the English policy)
  - `/el/about/`
  - `/el/members/`
  - `/el/projects/` and all 20 `/el/projects/<slug>/` pages
- `/admin` → 200, title `Sanity Studio`, **no robots meta**, crawlable (but not in the sitemap).
- `/robots.txt` → allows crawlers and names `https://cyprintmakers.com/sitemap-index.xml`.
- DNS: `ns1/ns2.vercel-dns.com`; no `google-site-verification` TXT record.

The audit found the noindex problem was broader than the Greek privacy page: the Greek about, members and every Greek project page are also marked noindex because their translations are incomplete.

## Decision

Do not translate the Greek policy or invent copy. A URL is either indexable and in the sitemap, or non-indexable and out. Therefore:

- The currently noindex Greek URLs are excluded from the sitemap.
- Alternates that point at an excluded noindex URL are removed from the remaining entries.
- The English pages for those pairs remain indexable and carry `en-GB` + `x-default`.
- Every indexable pair (home, contact, membership, news in both locales) carries `en-GB` + `el-CY` + `x-default`.
- The `x-default` always points at the English URL.

The `el-CY` condition in the brief cannot be met for the 24 English-only pages while their Greek counterparts are noindex. Adding `el-CY` there would point Search Console at excluded pages, which the brief forbids. They regain `el-CY` automatically when the translations land and the manifest stops excluding them.

## What changed

- `src/lib/seo/sitemap-manifest.ts` mirrors the page noindex rules and builds `{ noindex, lastmod }`.
- `scripts/sitemap-manifest.ts` writes `.sitemap.json` before the build from the same content source as the pages (Sanity, or fixtures with `--fixtures`).
- `astro.config.mjs` filters noindex/admin/preview/404 URLs, removes alternates to excluded pages, adds `x-default`, and applies `lastmod`.
- `lastmod` sources:
  - Sanity `_updatedAt` for home, about, contact, membership, members, projects, news and their detail pages.
  - The home date also includes the featured project/news document dates.
  - `/privacy/` uses the policy's effective date: `2026-11-05`.
  - `/news/` and `/el/news/` have no posts, so no reliable content date — no `lastmod` is emitted for those two.
- `scripts/build-studio.mjs` injects `<meta name="robots" content="noindex,nofollow">` into the static Studio shell.
- `src/lib/privacy.ts` shares the effective date between the privacy page and the sitemap manifest.
- Build scripts: `npm run build` and `npm run build:fixtures` generate the manifest automatically; `npm run sitemap:manifest` regenerates it by hand.
- No URLs, slugs or redirects changed. No rendering, styles or visible copy changed (the privacy date label is now a shared constant with the same text).

## Local build result (Sanity content)

Local `npm run build` output:

- 32 sitemap URLs.
- 0 noindex URLs in the sitemap.
- 0 `/admin`, `/preview` or `/404` URLs.
- 32/32 URLs have `en-GB` and `x-default`.
- 8 URLs carry the full `en-GB` + `el-CY` + `x-default` pair (home, contact, membership, news in both locales).
- 24 English-only URLs carry `en-GB` + `x-default` (about, members, privacy, projects index, 20 project details); their Greek counterparts are noindex.
- 30/32 URLs have `lastmod`; the two news indexes have none because there are no news posts.
- Every URL in the sitemap maps to a built page whose robots meta is `index, follow`.
- `/el/privacy/` is noindex and absent from the sitemap.
- `/admin` shell is `noindex,nofollow` and absent from the sitemap.
- `sitemap-index.xml` references `sitemap-0.xml`.
- `robots.txt` still allows crawlers and names the sitemap index.

The fixture build (`npm run build:fixtures`) was also exercised: 24 URLs, `/el/members/` and `/el/privacy/` excluded, the translated Greek about/projects/news included. Fixtures have no `_updatedAt`, so the fixture sitemap only carries the privacy `lastmod`; production content carries the rest.

## What is still blocked

- A Google Search Console account does not exist yet. The owner must create it and verify the property.
- DNS TXT verification is not set. The agent did not change DNS.
- Greek translations for privacy, about, members and projects. Until they land, those Greek URLs stay noindex and out of the sitemap, and the English counterparts have no `el-CY` alternate. This is deliberate.
- Live post-deploy verification. The build output was audited locally; the commands below must be repeated against the deployed site.
- Search Console coverage reports are not available until the property is verified and the sitemap is submitted.

## Owner runbook (when the property exists)

1. Create a **Domain property** for `cyprintmakers.com` (not a URL-prefix property). DNS is on Vercel (`ns1.vercel-dns.com`, `ns2.vercel-dns.com`), so this covers apex, `www`, and both schemes.
2. In Vercel DNS, add the `google-site-verification=…` TXT record Google supplies at the zone root. Do not add a meta tag to the code; that would require a build-time env var and a redeploy for no benefit on a static site.
3. **Sitemaps → submit `sitemap-index.xml`**, not `sitemap-0.xml`. Submitting the child splits the report and loses the index association.
4. First crawl expectations: coverage will show the excluded Greek pages (`/el/privacy/`, `/el/about/`, `/el/members/`, `/el/projects/`) as **Excluded by ‘noindex’ tag**. That is correct until the translations land, not an error.
5. Use **URL Inspection → Request indexing** only for the key pages: home, about, projects index, members, membership and contact, in both locales.
6. Re-check after two weeks:
   - **Pages → Alternate page with proper canonical tag** is expected on `www` and on the `el` alternates.
   - Check for soft 404s on retired member slugs; `vercel.json` keeps those redirects.
   - Check that the two news index URLs have no lastmod; that is intentional while there are no posts.
7. Do not add analytics, tag managers or tracking as part of this work. The privacy policy states the site sets no tracking; Search Console verification does not change that.

## Verification commands

Live audit (repeat after deploy):

```sh
curl -sS https://cyprintmakers.com/sitemap-index.xml
curl -sS https://cyprintmakers.com/sitemap-0.xml
curl -sS https://cyprintmakers.com/robots.txt
curl -sS https://cyprintmakers.com/el/privacy/ | grep 'name="robots"'
curl -sS https://cyprintmakers.com/admin | grep 'name="robots"'
```

Expected after deploy: the index is 200 and names `sitemap-0.xml`; the child has 32 URLs on current content, no `/el/privacy/`, `/el/about/`, `/el/members/`, `/el/projects/`, `/admin` or `/404`; every URL has `en-GB` and `x-default`; `el-CY` only points at URLs present in the same file; `/el/privacy/` and `/admin` return `noindex,nofollow`; robots still names `https://cyprintmakers.com/sitemap-index.xml`.

Local checks run:

```sh
cd site
npm run check       # 0 errors, 0 warnings, 0 hints
npm test            # 133 tests passed
npm run build       # full Studio + sitemap + Astro build
npm run test:e2e    # 141 passed, 1 skipped for the staging-only test
```
