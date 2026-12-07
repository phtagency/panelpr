# Panel PR — Site & Dashboard Report

_Prepared: 12 July 2026 · Repo: `phtagency/panelpr` (branch `main`) · Scope: whole app (public site + admin dashboard)_

---

## 1. Executive summary

Panel PR is a Next.js 16 marketing site for a Google Knowledge Panel / Digital PR
agency, with a private admin dashboard, a public blog, a Cloudinary media library
and a MongoDB content store. The site builds cleanly, lints with zero warnings, is
fully type-checked, and passes 78 automated tests.

This pass fixed **every issue from the previous review** — including one
**critical bug that broke all admin sign-ins** — and delivered the requested goals:

| Goal | Status |
| --- | --- |
| Fix the current issues | ✅ All P0/P1/P2 items addressed (see §5) |
| Super SEO friendly | ✅ Per-route canonicals, OG/Twitter cards, dynamic JSON-LD, real sitemap dates, breadcrumb data (see §6) |
| Super fast | ✅ No per-request body downloads, single settings read, keyset pagination, list projections (see §7) |
| Skeletons instead of loaders | ✅ Every page-level loader is now a skeleton matching the final layout (see §8) |
| Device-friendly UI/UX | ✅ 44 px touch targets, mobile card lists, sticky bars that never cover content (see §9) |

---

## 2. Verification (run on this machine, this pass)

| Check | Command | Result |
| --- | --- | --- |
| Production build | `npm run build` | ✅ passes — 27 routes, Cache Components + PPR |
| Lint | `npx eslint .` | ✅ **0 errors, 0 warnings** |
| Type-check | `npm run typecheck` | ✅ **0 errors** — now covers `src/**/*.js`, `src/**/*.jsx`, `scripts`, `tests` (it was a no-op before) |
| Unit tests | `npm run test` | ✅ **7 files / 78 tests** |
| Runtime `/check-knowledge-panel` | GET | ✅ 200, canonical `/check-knowledge-panel`, form + FAQ JSON-LD, nav pill on every page |
| Runtime `/api/knowledge-panel?q=…` | GET | ✅ `503 NOT_CONFIGURED` without a key, `502 UPSTREAM_ERROR` on a rejected key, `404` for an unknown ID |
| Runtime `/` | `next start` + GET | ✅ 200, canonical `https://panelpr.com`, JSON-LD present |
| Runtime `/blog` | GET | ✅ 200, canonical `/blog`, `og:url=/blog`, `og:image=/opengraph-image`, `twitter:card=summary_large_image` |
| Runtime `/sitemap.xml` | GET | ✅ 200, real `lastmod` values |
| Runtime `/robots.txt` | GET | ✅ 200, admin/api/login disallowed |
| Runtime `/admin` | GET | ✅ 200, renders the sign-in screen |
| Runtime `/api/admin/session` | GET | ✅ 401 (correct when signed out) |
| Build with **no** env vars | `.env` moved aside, `npm run build` | ✅ passes — the app degrades to built-in defaults |
| CI workflow | `.github/workflows/ci.yml` | ✅ lint → typecheck → test → build |

---

## 3. What the site is

| Area | Detail |
| --- | --- |
| Framework | `next@16.4.6` — App Router, Turbopack, `cacheComponents`, `partialPrefetching` |
| UI | React 19.3, Tailwind CSS 4.3 over CSS-variable design tokens, `lucide-react`, `next-themes` (dark default + light admin theme) |
| Data | `mongodb@7.9.1` direct driver — `blog_posts`, `site_settings`, `users`, `media_assets`, legacy `admins` |
| Identity | Firebase Auth (Google popup) → Firebase Admin 5-day HttpOnly session cookie `__panelpr_admin_session` |
| Media | Cloudinary signed direct-to-CDN uploads + Mongo catalogue |
| Safety | `sanitize-html` allow-list on write **and** read, same-origin CSRF guard, body/JSON guards, per-IP + per-account rate limits |

**Public routes:** `/`, `/blog`, `/blog/[slug]`, `/google-knowledge-panel-service`,
`/shovon-ahmed`, `/login` → `/admin`, `/opengraph-image`, `/robots.txt`,
`/sitemap.xml`, branded `not-found`.

**Admin routes:** `/admin` (Overview), `/admin/blog`, `/admin/blog/new`,
`/admin/blog/[id]`, `/admin/site`, `/admin/users`, `/admin/media`,
`/admin/no-access` (+ `/admin/404` legacy redirect).

**API:** `/api/admin/{session,settings,blog,users,media,media/signature}` — 6 endpoints.

**Roles:** `admin` (everything) and `editor` (own blog posts + media). The role is
read from MongoDB on every request — it is the single source of truth.

---

## 4. Critical bug that was fixed (P0)

`POST /api/admin/session` called `getFirebaseAdminAuth()` **without awaiting it**:

```js
// before — src/app/api/admin/session/route.js
identity = await getFirebaseAdminAuth().verifyIdToken(body.idToken, true);
sessionCookie = await getFirebaseAdminAuth().createSessionCookie(idToken, {...});
```

`getFirebaseAdminAuth()` is `async`, so it returns a **Promise**. Reading
`.verifyIdToken` off a Promise yields `undefined`, calling it throws a
`TypeError`, the `catch` block treats that as a server fault, and the route
answers `500 "Admin authentication could not be verified."` — i.e. **no
administrator could ever sign in.**

Lint and the production build both missed it; it surfaced only once
`npm run typecheck` was made to actually cover JavaScript. It is now:

```js
const auth = await getFirebaseAdminAuth();
identity = await auth.verifyIdToken(body.idToken, true);
```


---

## 5. Everything that was fixed

### 5.1 Authentication, sessions and rate limiting

| Fix | Where |
| --- | --- |
| Await the Firebase Admin SDK (see §4) | `api/admin/session/route.js` |
| **The rate limiter could lock the whole team out.** Each request consumed the IP bucket twice *and* wrote an empty string into a shared `email:` bucket limited to 3/minute — so the 4th sign-in attempt per minute anywhere on the instance returned `429` for every IP. Split into `checkIpRateLimit()` / `checkEmailRateLimit()`; an empty email never creates a bucket | `lib/admin/rate-limit.js`, `api/admin/session/route.js` |
| Rate-limit maps are capped (5k entries) so a spoofed `x-forwarded-for` flood cannot grow memory; the header is normalised to one client (with `x-real-ip` fallback) | `lib/admin/rate-limit.js` |
| **Writes now re-verify with Firebase** (`checkRevoked = true`). Every mutation used to run on the cached read path, contradicting the README. New `getRequestAdminVerified()` is used by blog save/delete, settings save, role changes, media upload/delete and upload signatures | `lib/admin/request.js`, `api/admin/{blog,settings,users,media,media/signature}` |
| **Two-tier session cache**: Firebase identity cached 10 min; the MongoDB user row (role + `sessionVersion`) re-read every **15 s** instead of 60 s. Demotions and revocations land fast on every instance with no Firebase call per request | `lib/firebase/admin.js` |
| `sessionVersion` is meaningful again: no longer reset to `0` on every sign-in, returned with the user, bumped on role change to invalidate caches | `lib/users/mongodb.js`, `lib/firebase/admin.js` |
| Sign-out clears that cookie's cached authorization immediately | `api/admin/session/route.js` |
| Sign-in errors reach the user. The client used to replace the server message (rate limited / not configured / database down) with one generic string | `context/AuthProvider.jsx` |
| Dead auth helpers removed (`isAuthorizedAdmin`, `isActiveAdminIdentity`, `getUserSessionVersion`) | `lib/firebase/admin.js`, `lib/admin/mongodb.js`, `lib/users/mongodb.js` |


### 5.2 Data correctness and pagination

| Fix | Where |
| --- | --- |
| **"Load more accounts" duplicated page one forever.** The API paginates by `cursor`; the UI sent `?skip=` and read `payload.nextSkip`, which never existed. Rewired to `?cursor=` / `nextCursor` with duplicate protection | `admin/users/UsersTable.jsx`, `admin/users/page.jsx` |
| **The user cursor itself was broken**: it encoded `last.uid` (documents use `firebaseUid`, so it was `undefined`) and compared `firebaseUid` while sorting by `_id`. Now a consistent `(lastLoginAt, _id)` keyset with null-safe branches, a matching index (`users_by_login_cursor`) and tamper-safe decoding | `lib/users/mongodb.js` |
| **The admin blog list was capped at 100 posts and its "use search" advice could not work** (search filtered the loaded 100 client-side). Now server-driven: `q`, `status`, `limit` and cursor pagination in MongoDB, 20 per page, "Load more posts" + "showing X of Y" | `lib/admin/blog.js`, `api/admin/blog/route.js`, `admin/blog/*` |
| **The media library was capped at 100 images with client-only search.** Now cursor-paginated (`createdAt`, `_id`) with server-side search and "Load more images" | `lib/admin/media.js`, `api/admin/media/route.js`, `admin/media/*` |
| "Access requests" disagreed between Overview (14-day window) and Users (any `user` account ever). Both now use the same 14-day window; the cutoff is supplied by the server so the client stays pure | `lib/admin/metrics.js`, `admin/users/*` |
| Editor dashboards no longer receive account totals they cannot act on | `lib/admin/metrics.js`, `admin/Overview.jsx` |
| Overview read `site_settings` twice; now once (React-cached `getSiteSettingsWithMeta` shared by layout, header, footer, homepage and JSON-LD) | `lib/admin/site-settings.js`, `admin/page.jsx` |

### 5.3 Performance

| Fix | Impact |
| --- | --- |
| `/blog` no longer sanitises every article body — `listPublishedBlogPosts()` returns list items through a projection | Removes megabytes of HTML and `sanitize-html` CPU per index render |
| Blog list, users and media use keyset pagination with matching indexes | Constant-time pages, no `skip()` drift |
| Settings are read once per request and shared through React `cache()` | One Mongo read instead of 2–4 per page |
| Fonts use `display: "swap"` | Text paints immediately, no invisible-text flash |
| Search/filter requests are debounced (280 ms) and abortable | No request storms while typing |
| JSON-LD, sitemap and canonical URLs come from cached settings/lists | No extra round-trips |

### 5.4 Code quality and hygiene

| Fix | Where |
| --- | --- |
| `npm run typecheck` validated **zero** source files (`include` had no JS). Added `src/**/*.js`, `src/**/*.jsx`, `scripts`, `tests` and fixed all 98 resulting type errors (mostly optional props without defaults) | `tsconfig.json` + UI kit |
| Unused dependencies removed: `next-cloudinary`, `jwks-rsa` (21 packages) | `package.json` |
| Dead exports removed (`clearAdminSessionCache`, `countMediaAssets`, `isSafeImageUrl`, `AdminSignIn`'s unused `benefits` array and commented block) | several |
| New regression tests for the rate limiter | `lib/admin/rate-limit.test.js` (6 tests) |
| The editor no longer loses caret/undo history when toggling Preview (it stays mounted) | `admin/blog/PostEditor.jsx` |
| The global ⌘S / ⌘↵ listener is registered once instead of on every keystroke | `admin/blog/PostEditor.jsx` |
| Relative timestamps no longer risk hydration mismatches | `BlogList`, `UsersTable`, `PostEditor` |

### 5.5 Second pass — closing the remaining gaps

| Fix | Detail |
| --- | --- |
| **Sign-in rate limiting now works across instances.** `consumeAttempt()` uses an Upstash/Vercel KV REST pipeline (`INCR` + `EXPIRE NX` + `TTL`) when `UPSTASH_REDIS_REST_URL`/`_TOKEN` (or `KV_REST_API_URL`/`_TOKEN`) are present, and falls back to the in-memory map when they are not — a store outage never blocks a legitimate sign-in. 4 new tests cover the Redis path and the fallback. | `lib/admin/rate-limit.js`, `api/admin/session/route.js` |
| **Editors get a real explanation instead of a 404** for administrator-owned posts. New `getAdminBlogPostForEditor()` returns `ok` / `not_found` / `forbidden`; the editor page renders "This post belongs to an administrator" with actions, and the API answers `403` + `POST_FORBIDDEN` instead of `404`. | `lib/admin/blog.js`, `admin/blog/[id]/page.jsx`, `api/admin/blog/route.js` |
| **Idle autosave** for posts that already exist: 25 s after the last change it saves silently with the **current** status (never unpublishes), shows "Autosaved …" in the save bar, and never creates a draft for a brand-new post. | `admin/blog/PostEditor.jsx` |
| **Responsive images.** New `CloudinaryImage` renders a `srcset` built from Cloudinary transforms with per-breakpoint `sizes`, so a phone downloads a ~400 px file instead of 1200 px. Applied to the blog index, article cover, admin thumbnails, media library and media picker. | `components/CloudinaryImage.jsx`, `lib/cloudinary/shared.js` |
| **The production build now succeeds with no environment variables at all** (verified by building with `.env` moved away). Structured data omits `dateModified` instead of reading the clock at prerender time, so CI, forks and misconfigured deployments build cleanly and render built-in defaults. | `components/StructuredData.jsx` |
| **CI pipeline**: `.github/workflows/ci.yml` runs `npm ci` → lint → typecheck → test → build on every push/PR. | `.github/workflows/ci.yml` |
| **System status panel** on the dashboard: sign-in, database, media and rate-limit health with the exact missing-variable hint, so a misconfiguration is visible in the product instead of only in logs. | `admin/page.jsx`, `admin/Overview.jsx` |
| `vercel` moved from `dependencies` to `devDependencies` (it is a CLI, not runtime code). | `package.json` |

### 5.7 New feature — "Check your Google Knowledge Panel"

A public lead magnet modelled on [AngryLoki/mreid-resolver](https://github.com/AngryLoki/mreid-resolver),
rebuilt for this codebase and hardened where the reference implementation is weak.

| Capability | Reference repo | Here |
| --- | --- | --- |
| Entity search | Google KG Search API with an inlined `VITE_` key | Same API, key is **server-only** behind `/api/knowledge-panel` |
| Filters | language, type, Wikipedia-only, Wikidata-only | Same four, plus an entity-type select |
| Entity view | all localisations + Google Search per language | Same data (localisation table) + Google News/Trends links and a copy-ID button |
| Direct ID lookup | `#/m/…` hash route | type or paste `/m/…`/`/g/…` into the search box |
| Abuse control | none (public key) | 20 requests/min per IP through the shared limiter (KV-backed) |
| Caching | none | searches 10 min, entities 30 min, Wikidata 1 h |
| Failure mode | raw error string | typed `429` / `503 NOT_CONFIGURED` / `502 UPSTREAM_ERROR` with neutral copy |
| Entry point | standalone site | **navbar pill “Check your panel”**, mobile menu item, footer link, sitemap |
| SEO | `<title>` only | canonical, OG/Twitter, `WebApplication` + `FAQPage` + `BreadcrumbList` JSON-LD, static page |

Files: `lib/knowledge-graph-shared.js` (pure helpers), `lib/knowledge-graph.js`
(KG + Wikidata clients, cache), `api/knowledge-panel/route.js`,
`app/check-knowledge-panel/{page,PanelChecker,loading}.jsx`, plus 26 new tests.
Requires `GOOGLE_KG_API_KEY`; without it the route answers `503 NOT_CONFIGURED`
and the build still passes.

### 5.6 Typography pass — no glyph is clipped any more

The hero heading was using `leading-none` (line-height 1) and its second line used
`background-clip: text`. That combination hides text: the gradient only paints
inside the element's background box, which with line-height 1 is shorter than the
font's ascender-to-descender extent, so descenders, accents and the top of tall
glyphs render fully transparent — and the two heading lines visually collided.

| Element | Before | After |
| --- | --- | --- |
| Hero `h1` | `leading-none` + `bg-clip-text text-transparent` | `leading-[1.05] text-balance break-words` + `.text-gradient` (padding grows the paint box, the matching negative margin keeps the layout pixel-identical) |
| Admin hero preview | `leading-tight` + `bg-clip-text` | `leading-[1.15] text-balance` + `.text-gradient` |
| Section `h2` | `leading-[1.1]` | `leading-[1.12] text-balance break-words` |
| CTA / founder / article headings | `leading-tight` | `leading-[1.15] text-balance` |
| Service & founder `h1` | `leading-[1.05]` / `leading-[1.02]` | `leading-[1.08]` / `leading-[1.06]` + `break-words` |
| Prices and step numbers | `leading-none` | `leading-[1.1] tabular-nums` |
| Founder stat | `leading-[0.85]` | `leading-[0.95]` (its label no longer collides) |
| `LinkButton` and the founder secondary CTA | `leading-none` (`py-[15px]`) | `leading-[1.15]` with `py-[14px]` — wrapped labels such as "Book a Free Strategy Call" no longer overlap, and the button height is unchanged |

Colours, spacing scale, layout and components were not changed — only font size,
line-height, tracking, wrapping and the gradient paint box. Verified in the built
HTML: the hero renders `leading-[1.05] text-balance` and
`.text-gradient{color:#0000;background-clip:text;padding-block:.18em;margin-block:-.18em}`
ships in the CSS bundle.




---

## 6. SEO implementation (verified in the live HTML)

| Tag / file | Before | Now |
| --- | --- | --- |
| Canonical URL | `/blog` and child routes inherited the homepage canonical | Every route declares its own (`/`, `/blog`, `/blog/<slug>`, service, founder) |
| `og:url` | Hardcoded to the homepage | Per route |
| `og:image` / `twitter:image` | `summary_large_image` with **no image** | Generated 1200×630 card at `/opengraph-image`, referenced everywhere; articles use their cover image when present |
| Twitter card | Incomplete | `summary_large_image` + title/description/images on every public route |
| `metadataBase` | Hardcoded `https://panelpr.com` | `NEXT_PUBLIC_SITE_URL` with a safe default, so previews never claim to be production |
| Sitemap | `lastModified: new Date()` for every URL on every request | Real `updatedAt`/`publishedAt` per post; static pages stamped at build time |
| Robots | `/admin`, `/api/` disallowed | Also `/login`; host and sitemap derived from the site URL |
| Structured data | One static graph, prices hardcoded, `sameAs: []`, stale `dateModified` | Generated from the dashboard document: organization name/description from settings, **offers derived from the editable pricing packages**, `sameAs` from hero social profiles, `FAQPage` from the editable FAQ, `dateModified` from the last save |
| Article structured data | `BlogPosting`, hardcoded publisher | `BlogPosting` (publisher name, `wordCount`, `inLanguage`) **plus `BreadcrumbList`** |
| Icons / theme | Default | `icons`, `apple-touch-icon`, light/dark `theme-color`, `color-scheme` |
| Internal navigation | Some raw `<a href="/">` | `next/link` everywhere internal (prefetch + client navigation) |
| Footer copyright | Hardcoded `© 2026` | Live `siteName`, no stale year and no prerender-time clock |
| Fonts | No `display` | `display: "swap"` — no FOIT, better LCP |

### Page-by-page metadata matrix

| Route | Title | Description | Canonical | OG image | JSON-LD |
| --- | --- | --- | --- | --- | --- |
| `/` | settings `browserTitle` | settings `metaDescription` | ✅ | ✅ | Organization, Person, WebSite, WebPage, Service + offers, FAQPage |
| `/blog` | `Blog \| Panel PR` | ✅ | ✅ | ✅ | — |
| `/blog/[slug]` | `<title> \| Panel PR` | post excerpt | ✅ | cover or generated | BlogPosting + BreadcrumbList |
| `/google-knowledge-panel-service` | ✅ | ✅ | ✅ | ✅ | Service + FAQ |
| `/check-knowledge-panel` | ✅ | ✅ | ✅ | ✅ | WebApplication + FAQPage + BreadcrumbList |
| `/shovon-ahmed` | ✅ | ✅ | ✅ | ✅ | Person |
| `/admin/*` | ✅ | — | — | — | `robots: noindex, nofollow` |

Recommended follow-up: submit `/sitemap.xml` in Google Search Console after any
domain change, and add Search Console verification if the client wants it (one
line in `layout.jsx`).

---

## 7. Speed: what changed and why it is faster

1. **The blog index no longer ships article bodies.** Posts were fetched *with*
   full HTML and sanitised on every request; now a projection returns only what
   the cards render.
2. **One settings read per request.** `getPublicSiteSettings()` and
   `getSiteSettingsWithMeta()` share a React `cache()` entry, so layout, header,
   footer, hero, JSON-LD and sitemap reuse one MongoDB read.
3. **Keyset pagination everywhere in the dashboard** (`updatedAt,_id`,
   `lastLoginAt,_id`, `createdAt,_id`) with matching compound indexes: page 50
   costs the same as page 1 and rows never duplicate.
4. **15-second role cache** — a dashboard render performs at most one Mongo read
   instead of a Firebase + Mongo round-trip per request, while revocations still
   land quickly. Writes always verify strictly.
5. **Debounced, abortable search** — typing one query issues one request, not
   twelve, and stale responses are cancelled.
6. **Fonts** load with `display: swap`; images already go through Cloudinary
   transforms (`q_auto,f_auto,w_…`), so no bytes are wasted.
7. **Skeletons instead of spinners** keep layout stable, removing cumulative
   layout shift (CLS) — a Core Web Vitals ranking factor.
8. **Responsive images.** `CloudinaryImage` emits a Cloudinary `srcset`
   (e.g. `w_320 … w_1600`) plus per-breakpoint `sizes`, so a phone downloads a
   ~400 px JPEG/WebP instead of a 1200 px one — the single biggest win for mobile
   LCP now that `/blog` no longer ships article bodies.


---

## 8. Skeletons instead of loaders

Every page-level placeholder mirrors the real layout, so nothing jumps when data
arrives. There is no spinner or "Loading…" text left anywhere.

| Surface | Component | Shape |
| --- | --- | --- |
| Admin gate (session check) | `admin/AdminBootScreen.jsx` | Full shell: sidebar with nav groups + user card, sticky header, 4 metric cards, two content cards |
| Admin route transitions | `admin/loading.jsx` | Header + 4 metric cards + large card |
| Overview | `admin/page.jsx` → `OverviewFallback` | Metric grid + two-column cards |
| Blog list | `admin/blog/page.jsx` | Header, search bar, 4 row skeletons |
| Blog list search / filters | `BlogList.jsx` → `PostRowSkeleton` | 4 rows while the server request is in flight |
| Post editor | `admin/blog/[id]/page.jsx` | Header, field card, editor card |
| Site content | `admin/site/page.jsx` | Header + 3 section cards |
| Users | `admin/users/page.jsx` | Header, search, table block |
| Media library | `admin/media/page.jsx` + `AssetSkeleton` | Header, upload dropzone, 6 image cards |
| Media picker dialog | `MediaPickerDialog` | 8 thumbnail skeletons |
| Homepage (`/`) | `HomepageSkeleton` | Hero + three section blocks |
| Blog index (`/blog`) | `BlogIndexSkeleton` + `blog/loading.jsx` | Heading + 4 article cards |
| Article (`/blog/[slug]`) | in-page skeleton + `blog/[slug]/loading.jsx` | Breadcrumb, title lines, cover, paragraphs |
| Global | `app/loading.jsx` | Header, heading, card grid, footer |
| Any route error | `admin/error.jsx`, `not-found.jsx` | Branded, with retry |

Skeletons are `aria-hidden` with one `sr-only` `role="status"` message and
`aria-busy` on the container, so screen-reader users hear "Loading …" once.

---

## 9. UI/UX for every device

| Improvement | Detail |
| --- | --- |
| Touch targets | All controls are ≥ 44 px tall on phones (`max-sm:min-h-11` in `controlStyles`), 36–40 px on pointer devices |
| Users table | Real `<table>` at `md+`; below that it becomes tappable cards (avatar, name, role badge, last active, change role) instead of a horizontally scrolling table |
| Sticky bars | `scroll-padding-bottom` on `html`, so the sticky save bar and the mobile keyboard never cover the last field |
| Editor | Preview no longer unmounts the editor (caret, selection and undo survive); ⌘S / ⌘↵ documented in the UI |
| Admin navigation | One `<nav aria-label="Admin">` surface; below `lg` it opens as a dialog sheet from the header button |
| Validation | Inline field errors, character counters that turn amber → red, limits mirrored from the server |
| Feedback | Toasts (`aria-live`) for saves and deletes, inline "Saved … by …" attribution, loading/disabled states on every async button, retryable errors |
| Theme | Dark by default, light theme toggle in the account menu, tokens cover both |
| Motion | `prefers-reduced-motion` honoured globally |
| Focus | Visible 3 px focus ring on every interactive element; dialogs are native `<dialog>` (focus trap + Escape) |


---

## 10. What is still open (and why)

Everything actionable from the first review is done. What remains is either
deliberate, needs a decision from you, or needs credentials/data I cannot supply:

1. **Distributed rate limiting needs credentials.** The code now supports
   Upstash/Vercel KV and falls back to per-instance counters. To activate it, set
   `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (or the Vercel KV
   aliases) in Vercel. The dashboard's *System status* panel shows which mode is
   active.
2. **End-to-end tests need credentials.** The CI pipeline runs lint, typecheck,
   unit tests and a full production build on every push. A Playwright flow
   ("sign in → publish → public page") requires a dedicated Firebase + MongoDB
   test project; adding it without those would produce a permanently red build.
3. **Traffic analytics need a Vercel token.** `@vercel/analytics` is collecting
   data, but reading it back requires a Vercel Web Analytics token. Instead of a
   fake chart, the dashboard now shows a real **System status** panel (sign-in,
   database, media, rate limiting) plus content metrics.
4. **The `admins` collection is intentional, and now documented.** A user document
   needs the Firebase UID, which only exists after the first sign-in, so
   `npm run admin:bootstrap -- email` pre-authorises an email and the first login
   binds it. The lookup runs **only** while that user has no assigned role, so it
   automatically goes quiet afterwards. There is no need to delete it unless you
   want to clean the database.
5. **`vercel` is now a dev dependency** (done above). If you prefer, drop it
   entirely and use `npx vercel`.
6. **Autosave restores nothing after a crash** — it re-saves the current editor
   state every 25 s of idle time for existing posts. A "restore last edit"
   history is a possible next step.
7. **Editor permissions are role-based, not per-post grants.** Editors can edit
   their own posts; anything an administrator wrote is admin-only (now with a
   clear screen). Per-post collaborators would be a product decision.

Optional polish that is safe to defer: an English-only copy review, a
`manifest.webmanifest` for installability, and richer dashboard charts once an
analytics source exists.


---

## 11. Operations runbook

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Yes | Firebase web app |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Yes | Firebase auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Yes | Must match the service-account project |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Yes | Firebase app id |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Yes | Admin SDK (single-line JSON, secret) |
| `MONGODB_URI`, `MONGODB_DATABASE_NAME` | Yes | Data store (`MONGODB_DB` also accepted) |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical host for metadata/sitemap (defaults to `https://panelpr.com`) |
| `GOOGLE_KG_API_KEY` | For the panel check | Server-only **Knowledge Graph Search API** key that powers `/check-knowledge-panel` |
| `CLOUDINARY_URL` **or** `CLOUDINARY_CLOUD_NAME` + `CLOUDINARY_API_KEY` + `CLOUDINARY_API_SECRET` | For media | Image uploads |
| `CLOUDINARY_UPLOAD_FOLDER` | Optional | Default `panelpr/blog` |
| `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (or Vercel KV `KV_REST_API_URL` + `KV_REST_API_TOKEN`) | Recommended | Shares sign-in rate-limit counters across all server instances. Without them the limiter is per instance — see *System status* on the dashboard. |

`NEXT_PUBLIC_*` values are baked in at build time — changing them needs a new
deployment.

### Commands

```bash
npm run dev         # local development
npm run build       # production build (27 routes)
npm run start       # run the production build
npm run lint        # ESLint, must stay at zero warnings
npm run typecheck   # tsc --noEmit over src/**, scripts/**, tests/**
npm run test        # Vitest (48 tests)
npm run admin:bootstrap -- admin@example.com   # provision the first administrator
```

### Sign-in troubleshooting

1. Firebase Console → Authentication → **Authorized domains** must include the
   exact host used for `/admin` (production domain, `panelpr.vercel.app`, previews).
2. Public `NEXT_PUBLIC_FIREBASE_*` values must exist **at build time**.
3. Google Cloud API-key HTTP-referrer restrictions must allow the domain.
4. MongoDB Atlas must allow Vercel's IPs, otherwise sign-in fails with
   "Your account could not be saved".
5. The sign-in screen prints the exact `auth/*` code and now also shows the
   server's own message (rate limit, misconfiguration, database).

### Deploy checklist

- [ ] `npm run lint && npm run typecheck && npm run test && npm run build`
- [ ] All environment variables present in Vercel (including `NEXT_PUBLIC_SITE_URL`)
- [ ] Authorized domains updated for the new host
- [ ] `curl -i https://<host>/api/admin/session` returns `401` when signed out
- [ ] `curl -s https://<host>/robots.txt` and `/sitemap.xml` return 200
- [ ] Resubmit the sitemap in Google Search Console after a domain change

