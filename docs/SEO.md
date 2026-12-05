# SEO: what's done and what's next

Read this before changing anything that affects search: `<head>`, structured data, the sitemap, robots, headers, redirects, URLs, titles or descriptions.

Last updated: 2026-12-05.

## Where things stand

In November 2026 the site had a full audit with the claude-seo plugin (`/seo audit`). Its health score was 73/100:

| Area         | Score |
| ------------ | ----- |
| Technical    | 78    |
| Content      | 63    |
| On-page      | 66    |
| Schema       | 62    |
| Performance  | 96    |
| AI readiness | 74    |
| Images       | 96    |

The technical and schema fixes below are deployed and checked on the live site. Content and on-page are the weak areas left.

## What's done

**Security and caching headers** (`public/_headers`):

- Every page sends HSTS, `nosniff`, Referrer-Policy, Permissions-Policy and `frame-ancestors 'none'`.
- `/_astro/*` is cached for a year as immutable.
- There's no full Content-Security-Policy, because Astro's inline scripts (theme, table of contents, image zoom) would need hashes or nonces.

**Sitemap** (`src/pages/sitemap.xml.ts`):

- A custom endpoint replaced `@astrojs/sitemap`, which was uninstalled because it can't read post data from the config.
- Each post gets a `lastmod` (`updatedDate ?? pubDate`).
- Thin tag pages are left out.
- `public/_redirects` sends `/sitemap-index.xml` and `/sitemap-0.xml` to `/sitemap.xml` with a 301.
- `robots.txt` and `<link rel="sitemap">` point to `/sitemap.xml`.
- The sitemap is submitted in Google Search Console and Bing.

**Thin tag pages:**

- A tag page with fewer than `MIN_INDEXED_TAG_POSTS` (3, in `src/posts.ts`) posts gets `noindex` and stays out of the sitemap.
- The 404 page is also `noindex`.
- The `noindex` prop on `BaseHead.astro` emits the robots meta instead of the canonical link.

**Structured data** (`src/components/BaseHead.astro`):

- One `Person` with `@id` `/about/#person`, reused on every page. Its `sameAs` comes from `SOCIAL_LINKS`.
- Home page: a `WebSite` + `Person` graph.
- `/about/`: `ProfilePage`.
- Posts: `BlogPosting`, with the author linked to the Person.
- `og:url` uses the canonical URL.

**About page:**

- One plain line on who the author is: "I'm a software engineer in Kraków…".
- `jobTitle` is "Software engineer".
- The user rejected a CV-style section listing roles, projects and certifications as unnatural. They don't want to be described only as a backend engineer, or as focused on SSO. Keep the page short and in their voice.
- `Serhii_Soldatov_CV.yaml` in the repo root is the user's CV source. It's untracked and contains their email, so never commit it.

**Related essays** (`relatedTo` in `src/posts.ts`, rendered in `src/layouts/BlogPost.astro`):

- Each post ends with up to 3 posts that share tags with it.
- Tags on more than a third of all posts (`django`, `python`) don't count, and rarer tags weigh more.
- Posts from the same series are skipped. Another series gets one slot, for its part 1.
- Outside a series, related essays replace the older/newer links. Older/newer show only when nothing is related.

**Share images** (`src/og.ts`):

- Every page has an `og:image` and `summary_large_image`.
- One card design for everything. Each post gets `/og/blog/<id>.jpg` with its title on the card, and every other page shares `/og.jpg`, which carries the home headline (`SITE_TAGLINE`). A post's `heroImage` and `heroStill` are no longer used for the preview.
- The cards are rendered at build time. `src/assets/og-card.png` is the design with the title area left empty: the floret, the divider and the site name are part of the picture. Satori lays out the title and sharp puts it on the card and writes the JPEG.
- To change the design, replace `og-card.png` (1200×630) and keep the title area empty. If that area moves, update `TITLE_BOX` in `src/og.ts`.
- The title font is a static TTF in `src/assets/fonts/`. Satori can't set variable axes, so Fraunces is a fixed instance with SOFT 100, opsz 72 and weight 500. Each title is measured and gets the largest size that fits, from 68px (two lines, as in the design) down.

**Content fixes:**

- **Typos:** a Cyrillic "С" in "Click" in the Okta guide; "Copy a issuer URL" in the Okta and Azure guides; "dublicate" in the DRF post.
- **Azure guide:** now says "Microsoft Entra ID (formerly Azure Active Directory)".
- **uv Docker post:** fixed the `PATH` in the final stage.
- **DRF validation post:**
  - Updated for DRF 3.17 (`updatedDate`, an update note, and test results on 3.16.1, 3.17.0 and 3.18.3).
  - The title was shortened to "Why Django REST Framework ignores your custom validation error messages".

## Monitoring

Drift baselines are stored locally in `~/.cache/claude-seo/drift/baselines.db`. They were captured on 2026-11-08, after the fixes above were deployed:

| ID  | Page                                          | Expected state          |
| --- | --------------------------------------------- | ----------------------- |
| 1   | `/`                                           | WebSite + Person schema |
| 2   | `/about/`                                     | ProfilePage schema      |
| 3   | `/blog/drf-custom-validation-error-messages/` | BlogPosting schema      |

After the 2026-11-08 push, `/seo drift compare` on these three pages should show only the About text, the DRF title and the related essays. Run it again after any change to the layout, `BaseHead.astro`, or the Astro version.

Not baselined: tag pages (the `noindex` on thin ones), and Core Web Vitals (no PageSpeed API key).

### Search Console, first snapshot (2026-11-06, exported 2026-11-10)

38 pages were indexed and 11 weren't. Impressions were in single digits per day. Nothing needs fixing.

| Reason                             | Pages | Why                                                                                                                                                                              |
| ---------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page with redirect                 | 5     | Expected. Probably the old sitemap URLs in `public/_redirects`, plus `http://`, `www.` or URLs without the trailing slash. The export didn't list them, so this isn't confirmed. |
| Discovered – currently not indexed | 5     | Tag pages Google hasn't crawled yet: `aws`, `cognito`, `drf`, `security`, `sso`.                                                                                                 |
| Crawled – currently not indexed    | 1     | URL unknown. Check it in Search Console. If it's a republished post with `canonicalUrl` pointing to HackerNoon or dev.to, that's expected.                                       |

- `aws` and `security` have 2 posts each, so they have `noindex` and aren't in the sitemap. Google found them through links on the posts. They should move to "Excluded by noindex" once crawled.
- `cognito` (4), `drf` (3) and `sso` (6) can be indexed and are in the sitemap. They're just waiting to be crawled. If they're still not indexed in December, request indexing for them in Search Console.

### Search Console, second snapshot (data to 2026-11-30, exported 2026-12-05)

37 pages were indexed and 10 weren't. Impressions jumped to about 90 a day on 26–27 November, then settled at about 20–40 a day. Over 3 months: 652 impressions, 4 clicks, average position 37.

- Every post published before December is indexed, and so are `/`, `/blog/`, `/about/` and `/projects/`. Home was recrawled on 2026-11-25, after the redesign. Its main heading is now the name instead of the old tagline.
- These sitemap pages aren't indexed:
  - The three posts from 2–4 December, which came after the export's data.
  - The tag pages `cognito`, `drf`, `sso` and `security`. `security` now has 3 or more posts, so it can be indexed and is in the sitemap.
  - Request indexing for all seven through URL inspection.
- 12 thin tag pages are still indexed even though they're out of the sitemap: `access-control`, `azure`, `developer-tooling`, `docker`, `e2e-testing`, `engineering-judgment`, `okta`, `opensearch`, `playwright`, `shell`, `testing` and `uv`. Google last crawled all of them on 3–5 November, before the `noindex`. They should move to "Excluded by noindex" once recrawled. If they're still indexed in January, check one with URL inspection.
- Page with redirect: 6 pages, up from 5. The new one is probably `/favicon.ico`, which now redirects.
- Drift compare on 2026-12-05 showed only expected changes: the redesigned home headings, the About description and the DRF title. The baselines still describe the old home page.

## What could be next

In priority order:

1. **Re-baseline drift** for the three pages, so the redesigned home page stops showing up as a change.
2. **Search Console performance data** (Queries and Pages exports). Check which pages are indexed and which queries bring traffic, then improve titles and descriptions based on that. Use `/seo google` (needs a Google API service account) or the Search Console website. This should decide most content work from here.
   - Open question: several posts are republished copies, set with `canonicalUrl`, from HackerNoon or dev.to. Search Console shows which version Google treats as the original.
3. **SSO series order.** The overview post `django-enterprise-sso-with-aws-cognito` is part 6. If it's really the introduction, making it part 1 gives the series a better starting point. Ask the user first.
4. **Weak related link.** Okta SSO links to the OpenSearch migration only because both are tagged `security`. The user may want to retag one of them.
5. **Loose end in the uv post.** It mentions `UV_PROJECT_ENVIRONMENT`, but no snippet sets it.
6. **`/seo cluster <topic>`**, only when the user is planning new posts.

Not worth doing:

- `/seo local`, `/seo ecommerce`, `/seo programmatic` and `/seo competitor-pages` don't fit a personal blog.
- Another full `/seo audit` should wait until there's search data or new content.
- Don't add FAQ or HowTo schema. Google no longer shows rich results for either.
