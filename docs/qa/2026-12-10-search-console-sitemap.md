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

## Implementation archive

The original agent prompt that produced this work is archived here for provenance; it is not operational guidance any more.

# Agent prompt — Search Console sitemap readiness (Cyprus Printmakers)

**Written:** 2026-12-10, at project close. **Owner has no Google Search Console account yet.** Do the code work now so that submission is a five-minute job later; do not create external accounts on the owner's behalf.

Copy everything below the line into the fresh agent session.

---

## Goal

Make `cyprintmakers.com`'s indexing surface correct and ready for Google Search Console, then document the one-off submission steps for the owner to run when the property exists. **There is already a working sitemap — do not build a second one.**

## Repo and stack facts (verify, don't assume)

- Repo: `~/Documents/GitHub/Cyprus-Printmakers`, Astro project in `site/`, working branch `site-build`.
- Live site: `https://cyprintmakers.com` (Vercel static output, apex canonical; `www` 307s to apex).
- Content: Sanity (`projectId` `hyel0os7`, dataset `production`); fixtures via `CONTENT_SOURCE=fixtures`.
- Bilingual: `en-GB` at `/`, `el-CY` at `/el/`.
- Sitemap: `@astrojs/sitemap` in `site/astro.config.mjs` → `sitemap-index.xml` + `sitemap-0.xml`.
- Robots: generated by `site/src/pages/robots.txt.ts`.
- Studio: static build at `/admin` (Sanity Studio, hash router), built by `site/scripts/build-studio.mjs`.

## Known defects to confirm and fix

Audit first with `curl` against the live site, then fix in code. Each item is a defect I found on 2026-12-10; re-verify before changing anything.

1. **A `noindex` URL is submitted in the sitemap.** `/el/privacy/` serves `noindex,nofollow` (the Greek page carries the English policy) but appears in `sitemap-0.xml` with an `hreflang="el-CY"` alternate pointing at it. Either exclude it from the sitemap via the integration's `filter`, or — only if the Greek translation now exists — make it indexable and drop the `noindex`. Do not do both halves halfway: a URL is either indexable and in the sitemap, or non-indexable and out. Record which choice you made and why.
2. **No `lastmod`.** The sitemap emits `loc` + `xhtml:link` alternates only. Add `lastmod` only from a genuinely reliable date (content `_updatedAt` from Sanity, or a real content date). If no reliable per-URL date exists, leave it out and say so in the record — an invented `lastmod` teaches Google to distrust the file.
3. **No `x-default`.** Each URL pair carries `en-GB` and `el-CY` alternates. Add `x-default` pointing at the English URL for every pair.
4. **`/admin` has no robots meta** (title is `Sanity Studio`) and is crawlable. Add `noindex,nofollow` to the Studio shell so the CMS is never indexed, and confirm `/admin` stays out of the sitemap.
5. **No DNS TXT records exist** for the domain (`ns1/ns2.vercel-dns.com`), so no Domain property is verified. Nothing to change in code — this belongs to the runbook below.

## Constraints

- Do not change URLs, slugs or redirects. `vercel.json` owns retired member redirects; Vercel owns `www` → apex.
- Keep the build static and keep bilingual parity: every sitemap change applies to both locales.
- No new runtime dependencies unless the integration cannot do it; prefer `@astrojs/sitemap` options.
- Do not touch rendering, styles, or copy.
- Conventional commits, one logical commit per item; run `npm run check`, `npm test`, and the Playwright suite in `site/` before each commit.
- If a fix cannot be verified without Search Console, say so explicitly rather than claiming success.

## Acceptance

- `curl -s https://cyprintmakers.com/sitemap-index.xml` → 200, references `sitemap-0.xml`.
- `sitemap-0.xml` → well-formed, every `<url>` has `loc`, `en-GB` + `el-CY` + `x-default` alternates, no `noindex` page present.
- `/el/privacy/` and `sitemap-0.xml` agree with each other (both indexable, or both excluded).
- `/admin` returns `noindex,nofollow`; `/robots.txt` still allows crawlers and still names `https://cyprintmakers.com/sitemap-index.xml`.
- No page that is `noindex` appears in the sitemap, and no page in the sitemap returns `noindex`.
- Both locales render identically to before (screenshot or e2e diff).
- `docs/qa/` gains a short record: date, what was wrong, what changed, what is still blocked on the account.

## Search Console runbook (write it into the record; the owner runs it later)

1. **Property type: Domain property** (`cyprintmakers.com`), because DNS is on Vercel (`ns1.vercel-dns.com`, `ns2.vercel-dns.com`). This covers apex, `www`, and both schemes with one property.
2. Verification: add the `google-site-verification=…` TXT record Google supplies at the zone root in Vercel DNS. Do not add a meta tag to the code — that would require a build-time env var and a redeploy for no benefit on a static site.
3. **Sitemaps → submit `sitemap-index.xml`**, not `sitemap-0.xml`. Submitting the child file splits the report and loses the index association.
4. First crawl expectations: coverage will show the excluded Greek privacy page until the translation lands. Treat "Excluded by ‘noindex’ tag" as correct there, not as an error.
5. Use **URL Inspection → Request indexing** only for the key pages: home, about, projects index, members, membership, contact — both locales.
6. Re-check after two weeks: Pages report for `Alternate page with proper canonical tag` (expected on `www` and on `el` alternates) and for any soft 404 on retired member slugs.
7. Do not add analytics, tag managers or tracking on the back of this work. The privacy policy states the site sets no tracking; adding Search Console verification does not change that, adding analytics would.

## Out of scope

Search Console API integration, analytics, performance budgets, content edits, design changes, sitemap for the retired `cyprus-printmakers-web.vercel.app` deployment, and any change to the membership or contact form flows.

Implementation status (added at close): the sitemap and Studio fixes landed in `a4156e2`; this record is `6fe2d08`. The push to `origin/site-build` is followed by a dirty-tree verification and a separate live audit; see the session record for the result.
