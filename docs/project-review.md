# Panel PR — Full Project Review & Admin Dashboard Design Study

_Reviewed: 28 November 2026 · Repo: `phtagency/panelpr` @ `ccfdf2d` · Scope: whole app, deep dive on `/admin`_

---

## 1. TL;DR

| Area | State |
| --- | --- |
| Build | ✅ `next build` passes (Next 16.4.6, Turbopack, Cache Components + Partial Prefetching), 15 routes |
| Lint | ✅ `eslint` passes with zero warnings |
| Type safety | ⚠️ Plain JS, no `checkJs`, no JSDoc contracts on ~50 files / 6,650 lines |
| Tests | ❌ None (no runner, no CI workflow) |
| Security posture | 🟡 Good primitives (server-side role checks, same-origin checks, `sanitize-html`, HTTP-only session cookie) but a **stale documented revocation path**, **no rate limiting**, and **two competing sources of truth** for admin identity |
| SEO | 🔴 `/blog` inherits the homepage `canonical` + `og:*` tags (verified in built HTML), no `og:image`, no `sitemap.xml`/`robots.txt` |
| Repo hygiene | 🔴 `atlas-credentials.env` and a pasted-diff file `on package-lock.json` are **tracked in git** |
| Admin dashboard UX | 🟡 Visually polished, but state-based panels (no URLs), 1,006-line client monolith, no dirty-state protection, no data on "Overview", WCAG-failing button contrast |

**The five things to fix first**

1. `atlas-credentials.env` + `on package-lock.json` are committed → remove from the index, fix the ignore rule.
2. README says "set `admins.active = false` to revoke access" — that no longer works; authorization now reads `users.role`. Repair the ops runbook before it is used in an incident.
3. `/blog` canonical + OG tags point at the homepage → fix root metadata, add per-page `alternates`/`openGraph` and an `og:image`.
4. `bg-brand text-white` inside `.admin-shell` is **2.72:1** contrast (brand is `#a78bfa` there) → use `text-brand-ink`.
5. Give the dashboard real routes (`/admin/blog`, `/admin/users`, …) plus unsaved-changes guards, then split `AdminPortal.jsx` into a shell + feature modules.

---

## 2. Project overview

### 2.1 What it is

A marketing site for **Panel PR** (Google Knowledge Panels + Digital PR agency) with a private content dashboard and a small public blog in one Next.js App Router project. No TypeScript, no tests, no component library — hand-written Tailwind v4 over a CSS-variable token layer.

### 2.2 Stack (verified against `package.json` / lockfile)

| Layer | Choice |
| --- | --- |
| Framework | `next@16.4.6` (App Router, Turbopack build, `cacheComponents`, `partialPrefetching`) |
| UI | `react@19.3.0`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `lucide-react@1.83.0`, `next-themes@0.4.6`, `next/font/google` (Inter body + Outfit display) |
| Data | `mongodb@7.9.1` direct driver (no ORM), collections `site_settings`, `blog_posts`, `users`, `admins` |
| Identity | Firebase Auth **client** (`@firebase/app`, `@firebase/auth`, Google popup, `inMemoryPersistence`) + Firebase **Admin** session cookies (`firebase-admin@14.5.1`) |
| Content safety | `sanitize-html` on every blog write **and** read |
| Observability | `@vercel/functions` `metric()` calls throughout the admin APIs |
| Analytics | `@vercel/analytics` |
| Declared but unused | `next-cloudinary`, `jwks-rsa` |

### 2.3 Route map (from `next build`)

```
○ /                                marketing homepage (13 sections)
○ /blog                            public blog index
● /blog/[slug]                     article (+ permanent redirects for renamed slugs)
○ /google-knowledge-panel-service  service landing page
○ /shovon-ahmed                    founder entity page
○ /login                           redirects → /admin
◐ /admin                           dashboard (server-verified session, PPR)
○ /admin/404                       "no dashboard access" screen (misused 404 route)
ƒ /api/admin/session               POST create session · GET whoami · DELETE sign out
ƒ /api/admin/settings              GET/PUT the six site-settings fields
ƒ /api/admin/blog                  GET list · POST/PUT save · DELETE remove
ƒ /api/admin/users                 GET paginated users · PATCH role
```

Missing at the app root: `not-found.jsx`, `error.jsx`, `sitemap.js`, `robots.js`, `opengraph-image`, `manifest`. Unknown URLs therefore fall back to Next's stock `_not-found` page.

### 2.4 Source layout

```
src/app/            routes + the three admin panels (AdminPortal/AdminBlog/AdminUsers)
src/components/     SiteHeader, SiteFooter, LinkButton, StructuredData, ThemeToggle, Icons
src/components/sections/  13 homepage sections (Server Components, Suspense-wrapped)
src/context/        AuthContext + AuthProvider (client session state)
src/lib/admin/      blog.js, site-settings.js, mongodb.js (admins), request.js (session guard)
src/lib/firebase/   admin.js (server), client.js (browser), identity.js (provider check)
src/lib/users/      mongodb.js (registration, role assignment, listing)
scripts/            bootstrap-admin.mjs (provision the first admin from a trusted machine)
```

### 2.5 Authentication & authorization flow

```
Browser                              Server                              External
───────                              ──────                              ────────
signInWithPopup(Google)
  └─ getIdToken()
  └─ signOut() client auth        POST /api/admin/session
                                  ├─ isSameOriginRequest?
                                  ├─ getAdminAuthConfigurationIssue?
                                  ├─ verifyIdToken(idToken, true)
                                  ├─ isGoogleIdentity? (email_verified + google.com)
                                  ├─ auth_time within 5 minutes?
                                  ├─ users.upsert by firebaseUid → role "user"
                                  │    (+ one-time bind to the legacy `admins` record)
                                  ├─ role admin|editor?          ── no ─→ 403 ROLE_REQUIRED
                                  └─ createSessionCookie(5 days) ─→ Set-Cookie
                                                                    __panelpr_admin_session
                                                                    (HttpOnly, SameSite=Lax)

Every /admin render and every admin API call:
  verifySessionCookie(cookie, checkRevoked = true)  → Firebase round-trip
  getUserByFirebaseUid(uid)                         → MongoDB round-trip
  compare email + role → { uid, email, name, photoUrl, role }
```

Authorization is re-evaluated from MongoDB on **every** request, so role changes and revocations take effect immediately — that part is well designed.

### 2.6 Data model

| Collection | Shape (essentials) | Indexes |
| --- | --- | --- |
| `site_settings` | `_id: "site"`, `settings{siteName, logoUrl, heroTitle, heroDescription, browserTitle, metaDescription}`, `updatedAt`, `updatedBy` | `_id` |
| `blog_posts` | `title, slug, slugHistory[], excerpt, content, contentFormat:"html", status:"draft"\|"published", author, createdByUid, createdByRole, publishedAt, createdAt, updatedAt` | unique `slug` |
| `users` | `firebaseUid, email, emailNormalized, name, photoUrl, emailVerified, provider, role, roleAssignedAt, createdAt, lastLoginAt, updatedAt` | unique `firebaseUid`, unique `emailNormalized`, `role`, `lastLoginAt+createdAt` |
| `admins` | legacy provisioning record: `email, role:"admin", active, firebaseUid, displayName, lastLoginAt` | unique `email`, partial unique `firebaseUid` |

### 2.7 What is already good (keep it)

- Server-side authorization on **every** admin API, with distinct 401 vs 403 paths.
- CSRF posture: `SameSite=Lax` **and** an `Origin`-must-match-forwarded-host check on all mutating routes.
- Body-length + JSON-parse guards on every request.
- `sanitize-html` allow-list on write and read (`toPublicPost`), no protocol-relative URLs.
- Slug history → `permanentRedirect`, unique index, and duplicate-key (`11000`) race handling.
- Role-aware UI **and** role-aware queries (editors never receive admin-authored posts).
- Last-admin protection in `assignUserRole`, plus "ask another administrator" self-demotion guard.
- Design tokens, `prefers-reduced-motion` support, visible focus rings.
- Suspense boundaries + PPR + `io()` — the caching model is used deliberately.
- `metric()` instrumentation on auth, settings, blog and user operations.

---

## 3. Issues

Severity: **P0** blocks safe operation · **P1** user-visible correctness/security · **P2** quality/maintainability · **P3** polish.

### P0 — 3.1 Secrets and junk files are tracked in git

`git ls-files` returns:

```
atlas-credentials.env
on package-lock.json
```

- `atlas-credentials.env` is MongoDB Atlas' onboarding file. It currently holds only warning comments, but the whole point of that file is to receive credentials. `.gitignore` has `.env*`, which only matches names **starting** with `.env` — so `atlas-credentials.env` is **not** ignored (verified with `git check-ignore`, which reports nothing).
- `on package-lock.json` is a 2 KB pasted `git diff` saved by accident (it contains the lucide-react dependency addition).

**Fix**

```powershell
git rm --cached atlas-credentials.env "on package-lock.json"
Remove-Item -LiteralPath "on package-lock.json"
```

```gitignore
.env*
!.env.example
*.env
```

Then rotate anything that may have lived in that file and add a `gitleaks`/`trufflehog` step to CI.

### P0 — 3.2 The documented revocation procedure no longer works

`README.md:44-45` tells operators:

> Set an admin record's `active` field to `false` in MongoDB to revoke dashboard access.

But `verifyAdminSessionCookie` (`src/lib/firebase/admin.js:123-153`) only consults `users`:

```js
const user = await getUserByFirebaseUid(identity.uid);
if (!isGoogleIdentity(identity) || user?.email?.toLowerCase() !== identity.email.toLowerCase()
    || (user.role !== "admin" && user.role !== "editor")) return null;
```

The `admins` collection is touched only once, by `bindAuthorizedAdmin` → `bindAdminIdentity`, and never read for authorization again. Flipping `admins.active` has **no effect**: an ex-admin keeps full access until someone edits `users.role`.

**Fix:** pick one authority. Either (a) remove `admins` from the auth path, correct the README to "set `users.role` to `user`" and drop the legacy bind, or (b) keep `admins` as the single allow-list and stop storing roles in `users`. Also delete the unused helpers `isActiveAdminIdentity` (`src/lib/admin/mongodb.js:122`) and `isAuthorizedAdmin` (`src/lib/firebase/admin.js:104`) — dead code that implies protection that does not exist.

### P1 — 3.3 No rate limiting or abuse controls on sign-in

`POST /api/admin/session` performs the expensive work: `verifyIdToken`, a Mongo upsert (`registerGoogleUser` creates a `users` document for **any** verified Google account), then `createSessionCookie`. Nothing throttles it. Consequences: Firebase Admin quota burn, unbounded self-service user documents, and no signal for credential-stuffing attempts.

**Fix:** per-IP + per-email token bucket (Upstash/Vercel KV, or an in-process LRU per instance) with 429s; alert on the existing `admin.auth.session_attempts{outcome="denied"}` metric; optionally refuse sessions for Google accounts that are not pre-provisioned.

### P1 — 3.4 Every request pays two network round-trips to authorize

`verifySessionCookie(cookie, /* checkRevoked */ true)` is a Firebase call and `getUserByFirebaseUid` is a Mongo call. The admin page does that, then every panel fetch (`/api/admin/blog`, `/api/admin/settings`, `/api/admin/users`) repeats it, so a single dashboard visit costs several verifications.

**Fix:** wrap the identity lookup in React `cache()` so a render only verifies once; drop `checkRevoked` from read paths in favour of a short (30-60 s) revocation cache plus an explicit "force revoke" that bumps a `sessionVersion` in Mongo; keep the `metric()` timing calls to prove the win.

### P1 — 3.5 The blog list endpoint ships every article body

`listAdminBlogPosts` (`src/lib/admin/blog.js:167-177`) maps **all** documents through `toPublicPost`, which runs `sanitize-html` over the full body, and the route returns that array. At ~30 k characters per post this is megabytes of JSON and CPU per dashboard load, while the UI only shows title, status and dates.

**Fix:** a projection helper for list responses (no `content`), fetch the body on selection, add `limit`/`cursor` + `status` and `q` filters, and index `status + updatedAt`.

### P1 — 3.6 `/blog` inherits the homepage canonical and OG tags (verified in build output)

Rendered `.next/server/app/blog.html` contains:

```html
<link rel="canonical" href="https://panelpr.com"/>
<meta property="og:url" content="https://panelpr.com"/>
<meta property="og:title" content="Panel PR | Google Knowledge Panel &amp; Digital PR Agency"/>
<meta name="twitter:card" content="summary_large_image"/>
```

Cause: `src/app/layout.jsx:25` sets `alternates.canonical: "/"` and `:37-43` hardcodes `openGraph.url`; `src/app/blog/page.jsx` only overrides `title`/`description`, so canonical + OG inherit from the root. `twitter:card` is `summary_large_image` but the project has **no** `og:image` anywhere, so every share renders a blank card. There is no `sitemap.js` or `robots.js` either.

**Fix**

```jsx
// src/app/blog/page.jsx
export const metadata = {
  title: "Blog | Panel PR",
  description: "Insights on personal branding, digital PR, and Google Knowledge Panels.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: "/blog",
    title: "The Panel PR blog",
    description: "Insights on personal branding, digital PR, and Google Knowledge Panels.",
    images: [{ url: "/images/og-blog.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/images/og-blog.png"] },
};
```

Then remove `alternates` from the root layout (keep `metadataBase`) so only `/` declares `/`, and add `src/app/sitemap.js` (static routes + `listPublishedBlogPosts()`), `src/app/robots.js`, and `src/app/opengraph-image.jsx` using `ImageResponse` from `next/og`.

### P1 — 3.7 A read path deletes data

`getStoredSiteSettings` (`src/lib/admin/site-settings.js:89-102`) **deletes** the `site_settings` document whenever stored settings fail validation. A legacy document, a manual edit, or a future field rename silently wipes the client's saved brand copy for every visitor, and nothing is logged about the lost values.

**Fix:** fall back to defaults, emit `site.settings.invalid_document` with the validation error, keep the raw document, and offer an explicit "reset to defaults" action in the dashboard behind a confirmation dialog.

### P1 — 3.8 The settings contract is brittle and unvalidated in the UI

`validateSiteSettings` requires the payload to have **exactly** the same number of keys as `DEFAULT_SITE_SETTINGS` (`site-settings.js:45`). Adding one field (`footerNote`, `accentColor`, `ogImageUrl`) makes every older client and any scripted `PUT` fail with a 400.

Meanwhile `initialSettings` in `AdminPortal.jsx:42-51` re-declares the same six defaults on the client, and `getLogoPreviewSource` (`AdminPortal.jsx:53-73`) re-implements `isValidLogoUrl`. Server limits (siteName 80, heroTitle 180, heroDescription 500, browserTitle 160, metaDescription 320) are not mirrored in the inputs — no `maxLength`, no inline errors — so an over-long paste becomes a generic 400 after submit.

**Fix:** validate per known key, ignore unknown keys but return them as a warning, and allow partial payloads merged over defaults. Export the field limits from a single `src/lib/admin/site-settings-shared.js` (no `server-only` import) and use it for `maxLength`, counters and inline validation on the client.

### P2 — 3.9 `AdminPortal.jsx` is a 1,006-line client monolith

It contains the sign-in hero, sidebar, header, mobile nav, five panels, two duplicated primitives (`Field`, `SaveNotice`) and all settings state. `AdminBlog.jsx` defines a second, slightly different `BlogField`. Consequences:

- no shared UI primitives → every new panel copies class strings;
- no routing → refresh always returns to the panel default, links to a specific section are impossible, browser Back leaves the dashboard;
- panel markup lives in a file that is already at the practical limit for review;

**Fix:** `src/app/admin/layout.jsx` (session check + shell) with nested routes and `usePathname()` for the active item, `src/app/admin/(panels)/…/page.jsx` per feature, and `src/components/ui/*` primitives (see §5.3).

### P2 — 3.10 Duplicate blog data loader with inconsistent behaviour

`AdminBlog.jsx` has `loadPosts()` (153-172) **and** an inline `fetch` in the mount effect (174-206) that do the same thing. The effect uses an `active` flag; `loadPosts` has no abort signal, so a save-then-unmount can set state on a dead component. Neither sends `AbortController`, and errors are surfaced through the same single `error` string as saves.

**Fix:** one `useBlogPosts()` hook with `AbortController`, separate `loadError` / `saveError`, and `refresh()` exposed to mutations.

### P2 — 3.11 Unsaved work is silently discarded

- `AdminBlog.startNewPost()` and `editPost()` (`AdminBlog.jsx:208-230`) replace `post` unconditionally — clicking another article in the list throws away the article you were writing, with no confirmation.
- `AdminPortal` keeps settings in one state object, so moving between *Site identity → Homepage* is safe, but leaving the dashboard is not: no `beforeunload`, no route guard, no dirty flag.
- The only feedback is a "Draft saved." / "Changes saved" line that disappears on the next action.

**Fix:** a `useUnsavedChangesGuard(isDirty)` hook (`beforeunload` + confirm on panel switch), a persistent "Unsaved changes" indicator in the save bar, and draft autosave every 20-30 s with a "Restore last edit?" prompt.

### P2 — 3.12 The editor loses the caret on every save and relies on deprecated APIs

`RichTextEditor` (`AdminBlog.jsx:44-128`):

- `document.execCommand(...)` is deprecated and varies by browser; toolbar buttons cannot show active state (no `aria-pressed`).
- Inserting a link uses `window.prompt("Enter a link URL")` — blocking, unstyled, no text/target options, no validation.
- `savePost()` increments `editorVersion` (`:263`) which remounts the contentEditable (`key={editorVersion}`) → caret, selection and scroll position are lost after every save.
- The server allow-list (`src/lib/admin/blog.js:12-37`) has no `img`/`figure`, so articles cannot contain images at all — a real gap for a PR/marketing blog.

**Fix:** adopt a maintained editor (TipTap or Lexical), or keep contentEditable but stop remounting after save (`setContent` only when the server body differs), add an inline link popover, paste-as-plain-text, word count, a Preview toggle that renders through the same sanitizer, and Cloudinary uploads (already a dependency) with `img`/`figure` added to the allow-list.

### P2 — 3.13 User management is a read-only-looking list with destructive controls

`AdminUsers.jsx`:

- `photoUrl` and `createdAt` are returned by `listUsers` but never rendered; no avatars, no column headers, no sorting, no search — finding one person among 200 means clicking "Load more".
- Changing a role fires immediately from a native `<select>`: no confirmation, no optimistic rollback, and a failed last-admin demotion only surfaces as a red banner afterwards.
- No "you" marker, no access-request queue (but `/admin/404` promises "an administrator needs to assign you access"), no way to deactivate an account.
- Pagination is `skip`-based (`/api/admin/users?skip=`), which duplicates or skips rows when users sign in between pages.

**Fix:** a real list with search (`?q=`), role filter chips, relative "last seen", avatar, "You" pill, confirmation dialog for demotions, and cursor pagination on `(lastLoginAt, _id)`. Add an "Access requests" queue (role `user` with a recent `lastLoginAt`).

### P2 — 3.14 Accessibility defects

| Problem | Evidence |
| --- | --- |
| **2.72:1** contrast on primary buttons | `.admin-shell` brand is `#a78bfa`, used with `text-white` in `AdminPortal.jsx:155`, `AdminBlog.jsx:320,493`, `admin/404/page.jsx:22`. `#a78bfa` with `#0a0d13` (the intended `--brand-ink`) is **7.15:1** |
| Duplicate navigation landmarks | two `<nav aria-label="Admin navigation">` exist in the DOM at every breakpoint (`AdminPortal.jsx:694`, `:804`) |
| `aria-current` on buttons | panel switchers are `<button>` with `aria-current="page"`; no tab semantics, so panel changes are not announced |
| No announcements | saving settings/posts changes the UI only; there is no `aria-live` region for results |
| Focus management | switching panels leaves focus in the sidebar and never moves it to the new `h1` |
| Tiny type | role badge `text-[9px]` (`:733`), breadcrumb `text-[11px]`, `text-white/60` body copy on the sign-in hero |

**Fix:** always pair a brand fill with `--brand-ink`, use `role="tablist"`/`role="tab"` + `aria-controls` (or real links), add `aria-live="polite"` for save results, move focus to the panel `h1` (`tabIndex={-1}`), and keep the smallest text at 11-12 px.

### P2 — 3.15 Dead dependencies and dead exports

- `next-cloudinary@7.1.1` — never imported (natural fit for the missing media library).
- `jwks-rsa@3.2.0` — never imported; `firebase-admin` already depends on `jwks-rsa@4.1.0`, so a second copy ships.
- `isActiveAdminIdentity`, `isAuthorizedAdmin` — exported, never called.
- `@firebase/app` / `@firebase/auth` are Firebase's **internal** packages (public entry points are `firebase/app`, `firebase/auth`); it works but is unsupported and tied to internal layout.

### P3 — 3.16 Public-site details

- `SiteHeader` / `SiteFooter` render internal links as raw `<a href="/blog">` (confirmed in the built HTML) → full reload, no prefetch, no client navigation. Keep `<a>` only for external URLs and hash anchors.
- The mobile menu is a `<details>` element: it does not close on link click and has no Escape / outside-click handling.
- Content the dashboard implies is editable is actually hardcoded: FAQ (`site-content.jsx`), pricing, services, case studies, founder bio, and the JSON-LD in `StructuredData.jsx` (which keeps `name: "Panel PR"` even after `siteName` changes).
- `SiteFooter` hardcodes "© 2026".
- Admin dates use `toLocaleDateString("en-US")` with no `timeZone`, while public pages use UTC → dates can differ by a day for non-US editors.

### P3 — 3.17 No safety net

No unit/integration tests, no Playwright smoke test for "sign in → publish → public page", no CI workflow, no `typecheck` script, no `engines` field (the README's Node 24 requirement is unenforced), and error logging is `console.error("…")` with no request id, so a support ticket cannot be tied to an event.

**Cheap first steps:** add `engines`, a `typecheck` script (`tsc --noEmit` with `checkJs` limited to `src/lib`), Vitest for `validateBlogPost` / `validateSiteSettings` / `createSlug`, Playwright for the publish path, and a `requestId` in every error log.

---

## 4. Admin dashboard design review

### 4.1 Current structure

```
┌ sidebar (264px, dark #0f141e) ┐┌ header (72px, sticky) ─────────────────────────┐
│ logo + "CONTROL ROOM"         ││ Panel PR / Workspace   [View site] (A) [Sign out]│
│ WORKSPACE                     │└────────────────────────────────────────────────┘
│  Overview        ◀ active     │┌ mobile-only nav row (48px, sticky under header) ┐
│  Site identity                │└────────────────────────────────────────────────┘
│  Homepage                     │
│  SEO & metadata               │┌ content: max-w-1320, p-5 → p-10 ───────────────┐
│  Blog posts                   ││ [panel heading]                                 │
│  Integrations                 ││ [card]                                          │
│  User management              ││                                                 │
│ ──────────────────────        ││                                                 │
│ (avatar) name / email / role  ││                                                 │
│ ↗ Open public website         ││                                                 │
└───────────────────────────────┘└─────────────────────────────────────────────────┘
```

### 4.2 What works

- Clear two-tone shell (chrome darker than canvas) reads as a tool, not a blog.
- Icon + label navigation with an obvious active state; role filtering means editors only see what they can use.
- Consistent card language, generous whitespace, no visual noise.
- The sign-in screen is genuinely good: split layout, brand story on the left, one action on the right, security reassurance next to the button.
- Accessible focus ring, reduced-motion support, real `<label>` elements.

### 4.3 Where the design breaks down

**a) The chrome spends pixels on nothing.**
On a phone the header (72 px) plus the secondary nav row (~48 px) eat 120 px before content; the sidebar repeats the same links at `lg`. Two navigation surfaces with the same `aria-label` exist simultaneously in the DOM.

**b) "Overview" has no overview.**
It opens with an eyebrow, a greeting and a decorative gradient card ("Your next update starts here") with a 150 px globe watermark, then a grid of six shortcut cards, then two more shortcut lists ("Quick links", "Signed in securely"). Every element is navigation — there is not a single fact about the site. A dashboard's job is to answer "is anything wrong / what changed / what should I do next" at a glance.

**c) The panel is not a location.**
`activePanel` is React state, so: refresh → back to Overview, Back button → leaves `/admin`, no deep link to a post, no tab title change, no way to send a colleague "the SEO panel". Editors always land on Blog and cannot see a URL for it.

**d) Three Save buttons, one write.**
Identity, Homepage and SEO are three separate "pages" over the **same** six-field document, each with its own `SaveNotice`. Saving on "Homepage" silently persists siteName and metaDescription too. Users cannot tell what is committed when.

**e) Everything is a card, and every card has a border.**
`border border-line bg-surface` on page background with 1 px borders everywhere flattens hierarchy: the sidebar, the header, cards and inputs all share the same weight. There is no elevation ladder, so scanning relies on position only.

**f) Inconsistent craft details.**
Radii: `rounded-lg`/`xl`/`2xl`/`3xl`/`full` are all used for comparable elements. Buttons alternate between `text-white` and `text-brand-ink` (one of which fails contrast). Type sizes jump 9/10/11/12/13/14/16/18/20/24/30/36 px with no ramp. Hard-coded hexes `#0f141e`, `#0a0d13`, `#17152a` bypass the token layer, so the admin palette cannot be tuned in one place.

**g) Feedback is thin.**
"Loading the blog editor…" text, "Loading accounts…" text, no skeletons; errors are persistent red banners with no retry; success is a line of text that vanishes; no toasts, no inline field errors, no "last saved" timestamp even though `updatedAt`/`updatedBy` are stored.

**h) Long-form work is not supported.**
The editor sits below the list on anything narrower than `xl`; the actions are at the bottom of the card; the preview for SEO is a hand-built fake of a Google result while the homepage preview is a different component; there is no word count, no reading time, no "last edited" attribution.

---

## 5. Design ideas for the admin dashboard

### 5.1 Information architecture: make panels into places

Adopt nested routes so every panel has a URL, a `document.title`, browser history and shareability. Keep the shell in a layout so it renders once.

```
src/app/admin/
  layout.jsx                 session check → <AdminShell> (sidebar + topbar + ⌘K)
  page.jsx                   Overview: metrics, needs attention, recent activity
  blog/page.jsx              list: search, status filter, cursor paging
  blog/new/page.jsx          editor (blank)
  blog/[id]/page.jsx         editor (loads one post server-side)
  site/page.jsx              ONE settings document, three anchored sections,
                             single sticky save bar
  users/page.jsx             people table + access requests
  media/page.jsx             (new) Cloudinary library
  no-access/page.jsx         rename of /admin/404
  error.jsx / loading.jsx    route-level skeleton + error boundary
```

- Active nav from `usePathname()` (`pathname.startsWith("/admin/blog")`), so items are real `<Link>`s with `aria-current="page"`.
- Decide editor access explicitly rather than "hide everything but blog" (e.g. blog + media, read-only site preview).
- Replace `/admin/404` with `/admin/no-access`; keep a redirect from the old path for bookmarks.

### 5.2 Shell layout: one nav surface, a real top bar, room to breathe

```
┌───────────────────────────────┬──────────────────────────────────────────────────────┐
│ Panel PR           Production │  Content / Blog posts          ⌘K   ?   ◐   (A) ▾    │
│ ───────────────────────────── │ ──────────────────────────────────────────────────── │
│ ⌘K  Search or jump to…        │  Blog posts                        [+ New post]  ⋯     │
│                               │  ┌───────────────────────┬──────────────────────────┐ │
│ CONTENT                       │  │ [search] [All ▾]      │ New article              │ │
│   Blog posts          12      │  │ ────────────────────  │ Title .................  │ │
│   Media                 —     │  │ ● Published  Nov 12   │ /blog/slug  (editable)   │ │
│ SITE                          │  │ ○ Draft      Nov 10   │ Excerpt ....  210/280    │ │
│   Site content         ●      │  │ ○ Draft      Nov 09   │ ┌ toolbar ─────────────┐ │ │
│ PEOPLE                        │  │ …                     │ │ B I H2 • “ 🔗        │ │ │
│   Users                 3     │  │                       │ └──────────────────────┘ │ │
│   Access requests       1     │  │ [Load more]           │ editor …                 │ │
│ ───────────────────────────── │  └───────────────────────┴──────────────────────────┘ │
│ ⚙ Settings                    │  ┌ sticky actions ────────────────────────────────────┐│
│ ⏏ Sign out                    │  │ Unsaved changes · saved 2 min ago by admin@…      ││
└───────────────────────────────┴──┴───────────────────────────────────────────────────┘
```

Concrete recommendations:

1. **One navigation surface.** Below `lg`, drop the horizontal nav row entirely and open the sidebar as a sheet from a menu button. Removes 48 px of permanent chrome and the duplicated landmark.
2. **Grouped nav with counts.** `CONTENT / SITE / PEOPLE` groups, each item showing a count or status dot (drafts, pending access requests). Collapse to icons at `md`.
3. **A user menu, not a sign-out button.** One avatar button → menu with name, email, role, theme, "View site", "Sign out". Sign-out is destructive and should not sit permanently in the header.
4. **Environment badge.** "Production" / "Preview" from `process.env.VERCEL_ENV` — prevents an editor believing a change is live when it is not.
5. **Command palette (⌘K).** No new dependency required: a `<dialog>` + a filtered list of panels, posts and actions. ~120 lines with `useDeferredValue`.
6. **Sticky top bar with page context**: breadcrumb + the panel's primary action (`+ New post`), so it stays reachable while scrolling.

### 5.3 Overview that answers three questions

Replace the hero with a factual overview: **Is anything wrong? What changed? What next?**

```
┌ Published ─────┐┌ Drafts ────────┐┌ People ────────┐┌ Site updated ──┐
│ 12   ↑ 2 / 30d ││ 3   1 stale    ││ 4   1 pending  ││ 2h ago         │
└────────────────┘└────────────────┘└────────────────┘└────────────────┘
┌ Needs attention ───────────────────────┐┌ Recent activity ──────────────┐
│ • Draft "…" untouched for 41 days      ││ admin@… published "…"  2h ago │
│ • 1 access request waiting 3 days      ││ admin@… updated homepage 1d   │
│ • Meta description is 208 chars (long) ││ editor@… saved draft 2d       │
└────────────────────────────────────────┘└───────────────────────────────┘
┌ Shortcuts ──────────────────────────────────────────────────────────────┐
│ [New post] [Edit homepage] [Manage users] [Open public site]            │
└─────────────────────────────────────────────────────────────────────────┘
```

The data already exists in Mongo — one aggregation, server-rendered, no client fetch:

```js
// src/lib/admin/metrics.js
import "server-only";
import { getMongoDb } from "@/lib/mongodb";

export async function getOverviewMetrics() {
  const db = await getMongoDb();
  const [byStatus, users, pending, settings] = await Promise.all([
    db.collection("blog_posts").aggregate([
      { $group: {
          _id: "$status",
          count: { $sum: 1 },
          lastUpdated: { $max: "$updatedAt" },
          oldestDraft: {
            $min: { $cond: [{ $eq: ["$status", "draft"] }, "$updatedAt", null] },
          },
      } },
    ]).toArray(),
    db.collection("users").countDocuments(),
    db.collection("users").countDocuments({ role: "user", lastLoginAt: { $ne: null } }),
    db.collection("site_settings").findOne(
      { _id: "site" },
      { projection: { updatedAt: 1, updatedBy: 1 } },
    ),
  ]);
  return { byStatus, users, pending, settings };
}
```

Render four `<MetricCard>`s (`value`, `label`, `delta`, `tone`) with `tabular-nums`, and put `aria-live="polite"` on the activity list so a manual refresh is announced.

### 5.4 A real design-token layer for the admin surface

The admin currently mixes tokens with hard-coded hexes and raw Tailwind palette colours (`red-950`, `blue-300`, `white/[0.04]`). Add a semantic admin layer and a status set that works on both the dark shell and (optionally) a light admin theme:

```css
/* src/app/globals.css — after the existing .admin-shell block */
.admin-shell {
  /* surfaces */
  --admin-canvas: #0a0d13;
  --admin-chrome: #0d131c;
  --admin-panel: #111722;
  --admin-panel-raised: #151d2a;
  --admin-line: #222c3b;
  --admin-line-strong: #2f3b4d;

  /* text */
  --admin-text: #eef2f7;
  --admin-text-muted: #a7b1c2;

  /* accent — never white text on --brand */
  --admin-accent: #a78bfa;
  --admin-accent-ink: #17112c;          /* 7.15:1 on the accent */
  --admin-accent-soft: rgb(167 139 250 / 0.14);

  /* semantic status (replaces red-950/red-300/blue-300) */
  --success: #34d399;  --success-bg: #102b23;  --success-border: #1d4f3c;
  --warning: #fbbf24;  --warning-bg: #2b2310;  --warning-border: #574318;
  --danger:  #f87171;  --danger-bg:  #2b1418;  --danger-border:  #5c2630;
  --info:    #93c5fd;  --info-bg:    #101d2b;  --info-border:    #24405c;
}

@theme inline {
  /* expose them to Tailwind utilities */
  --color-admin-chrome: var(--admin-chrome);
  --color-panel: var(--admin-panel);
  --color-panel-raised: var(--admin-panel-raised);
  --color-success: var(--success);
  --color-success-bg: var(--success-bg);
  --color-warning: var(--warning);
  --color-warning-bg: var(--warning-bg);
  --color-danger: var(--danger);
  --color-danger-bg: var(--danger-bg);
  --color-info: var(--info);
  --color-info-bg: var(--info-bg);
  --radius-card: 1rem;
  --radius-control: 0.625rem;
}
```

Then the shell reads `bg-admin-chrome`, cards read `bg-panel`, alerts read `border-danger/30 bg-danger-bg text-danger` — and a light admin theme becomes a single `[data-theme="light"] .admin-shell { … }` override instead of a rewrite.

### 5.5 Typography, spacing and elevation rules

| Use | Value |
| --- | --- |
| Page title | 24-28 px, `font-display`, `font-semibold`, `tracking-tight` |
| Section title | 16-18 px semibold |
| Body / control text | 14 px / `text-ink-secondary` |
| Meta, counters, timestamps | 12 px / `text-muted`, `tabular-nums` |
| Micro label (nav group, eyebrow) | 11 px, `uppercase`, `tracking-[0.12em]` — never below 11 px |
| Card radius | `rounded-2xl` for panels, `rounded-xl` for controls, `rounded-full` only for pills/avatars |
| Section rhythm | 24 px between fields, 32 px between cards, 40 px page top |
| Elevation | canvas → panel (1 px `--admin-line`) → raised (panel + `shadow-[0_1px_0_rgb(255_255_255_/_0.03)]`). Reserved for modals/popovers only, not for every card |

Buttons: one primary (brand fill + **`text-brand-ink`**), one secondary (line border), one ghost, one destructive. Height 40 px, radius `--radius-control`, `gap-2`, icon 16 px, loading state swaps the icon for a spinner and keeps the label width stable.

### 5.6 A tiny UI kit (this is the highest-leverage refactor)

Create `src/components/ui/` and delete the duplicated class strings:

| Component | Props | Replaces |
| --- | --- | --- |
| `Button` | `variant: primary \| secondary \| ghost \| danger`, `size: sm \| md`, `loading`, `icon` | 17 hand-written `<button>` elements across the three admin files |
| `Card` | `as`, `padded`, `tone` | `rounded-2xl border border-line bg-surface p-5…` |
| `Field` | `label, help, error, counter, maxLength, multiline, required` | `Field` + `BlogField` |
| `Badge` | `tone: neutral \| brand \| success \| warning \| danger` | status pills, role badges ("Published", "Draft", `user.role`) |
| `Alert` | `tone`, `title`, `onRetry` | five copies of `border-red-400/20 bg-red-950/40 …` |
| `Toast` + `useToast` | `success \| error`, auto-dismiss, `aria-live` | notice/error state in every panel |
| `Dialog` | focus trap, Escape, `aria-modal` | `window.confirm` / `window.prompt` |
| `Skeleton` | `className` | "Loading posts…" text |
| `SaveBar` | `dirty`, `saving`, `savedAt`, `savedBy`, `onSave`, `onDiscard` | `SaveNotice` ×3 |
| `MetricCard` | `label`, `value`, `hint`, `tone` | new Overview |

```jsx
// src/components/ui/Button.jsx
import { Loader2 } from "lucide-react";

const variants = {
  primary: "bg-brand text-brand-ink hover:bg-brand-light",
  secondary: "border border-line text-ink-secondary hover:border-brand/50 hover:text-ink",
  ghost: "text-ink-secondary hover:bg-white/[0.05] hover:text-ink",
  danger: "border border-danger/40 text-danger hover:bg-danger-bg",
};
const sizes = { sm: "h-9 px-3 text-xs", md: "h-10 px-4 text-sm" };

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon: Icon,
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type="button"
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              : Icon ? <Icon size={16} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
```

Sticky save bar (fixes the "actions below the fold" problem and the duplicated notices):

```jsx
// src/components/ui/SaveBar.jsx
export default function SaveBar({ dirty, saving, savedAt, savedBy, onSave, onDiscard, disabled }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-8 border-t border-line bg-[var(--admin-canvas)]/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-xs text-muted">
          {saving ? "Saving…" : dirty ? "Unsaved changes" : savedAt
            ? `Saved ${savedAt}${savedBy ? ` by ${savedBy}` : ""}`
            : "All changes saved"}
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onDiscard} disabled={!dirty || saving}>Discard</Button>
          <Button onClick={onSave} loading={saving} disabled={!dirty || disabled || saving}>
            Save changes
          </Button>
        </div>
      </div>
    </div>
  );
}
```

### 5.7 Blog: list + editor as two real screens

- **List:** search box (`?q=`), status tabs (`All / Published / Drafts`), sort (`Recently updated`), row = status dot + title + slug + `updatedAt` (relative) + author; row actions in a `⋯` menu (Edit, Duplicate, Preview, Copy link, Unpublish, Delete). Empty state with the primary action, skeleton rows while loading.
- **Editor:** two columns above `lg` (fields left, preview right), a sticky header with `status · last saved`, and the sticky `SaveBar` at the bottom. `⌘S` saves a draft, `⌘↵` publishes.
- **Guardrails:** confirm before leaving with unsaved changes; slug field shows the final URL and warns when it changes ("old URLs will redirect"); character counters turn amber → red as they approach limits; `Publish` opens a confirmation sheet summarising title, slug and excerpt (a careless publish is the most expensive mistake in this app).
- **Preview:** render the sanitized HTML with the same prose classes used on `/blog/[slug]`, ideally by reusing a shared `ArticleBody` component so preview and production cannot diverge.
- **Drafts:** autosave every 20-30 s (`PUT` with `status: "draft"`), show "Draft saved at 14:32", and offer restore after a crash.

### 5.8 People: from role dropdowns to an access workflow

```
┌ Access requests (1) ───────────────────────────────────────────────┐
│ (avatar) Nadia R.  nadia@…  asked 3 days ago   [Grant editor] [×]   │
└─────────────────────────────────────────────────────────────────────┘
┌ People ──────────────────────────────  [search…]  [All ▾]  [Invite] ┐
│ (avatar) Name            Role ▾      Last active    Actions          │
│ (A) Shovon Ahmed  You    Admin ▾    2 min ago       ⋯                │
│ (N) Nadia Rahman         Editor ▾   3 days ago      ⋯                │
└──────────────────────────────────────────────────────────────────────┘
```

- Show the avatar from `photoUrl` (already fetched) with initials fallback, plus a "You" pill.
- Role changes go through a `Dialog` that states the consequence ("Editor can create and publish posts"), with the previous value shown; destructive demotions name the last-admin rule up front.
- Add `lastActive` as relative time (`Intl.RelativeTimeFormat`), sorted by recency, with search + role filter server-side.
- Because `users` are created on first Google sign-in, an "Access requests" queue is the missing link between the `/admin/no-access` promise and reality.

### 5.9 Settings: one document, one save

Since identity, homepage copy and SEO all live in the same Mongo document, present them as **one** page with three anchored sections and a single `SaveBar`:

```
Site content                                    Saved 2 hours ago by admin@…
┌ Identity ─────────────────────────────────────────────────────────────┐
│ Logo  [preview]  [Upload] or paste a URL          Site name  [Panel PR]│
└───────────────────────────────────────────────────────────────────────┘
┌ Homepage ─────────────────────────────────────────────────────────────┐
│ Hero heading     [………………………………………]  42/180                         │
│ Hero description [………………………………………]  168/500  [Live preview ▸]    │
└───────────────────────────────────────────────────────────────────────┘
┌ SEO & metadata ───────────────────────────────────────────────────────┐
│ Title 54/60 ✓   Description 208/160 ⚠                                   │
│ [Google result preview]  [Social card preview]                         │
└───────────────────────────────────────────────────────────────────────┘
```

- Use one preview component with tabs (Search result / Social card / Homepage hero) instead of two ad-hoc previews.
- Show limits and recommendations (`title ≤ 60`, `description ≤ 160`) with green/amber states, not just a raw character count.
- Replace the "Logo image URL" text input with an upload (Cloudinary) **plus** a URL field for advanced users; validate dimensions and show the preview at real size.
- Swap the static "Integrations" panel for something real: media storage status, analytics connection, Search Console verification, and the last deploy — each with state ("Connected", "Not configured").

### 5.10 Loading, empty, error

| State | Today | Better |
| --- | --- | --- |
| Page load | Full-screen spinner with 3 rotating rings | Shell renders immediately with skeleton cards; keep the spinner only for the session check |
| List load | "Loading posts…" text | 3-5 skeleton rows |
| Empty | Dashed box + copy | Illustration/icon + one primary action + secondary link |
| Error | Persistent red banner, no retry | `Alert` with the message, a `Retry` button, and a copyable `requestId` |
| Success | Line of text that vanishes | Toast (3 s) + persistent inline "Saved … by …" |
| Long action | Label swap | Label + spinner, optimistic row state, disabled controls |

### 5.11 Mobile

- Remove the second nav row; use a sheet triggered from the header.
- Keep the primary action in thumb reach: `+ New post` as a floating action or in the sticky header.
- Make list rows tappable whole-width; move destructive actions into a row menu, never next to the row title.
- Test the editor at 375 px: toolbar should scroll horizontally with edge fades, and the sticky `SaveBar` must not cover the caret when the keyboard is open (`scroll-padding-bottom`).

### 5.12 Accessibility checklist for the redesign

- [ ] Every brand-filled control uses `text-brand-ink` (≥ 4.5:1).
- [ ] One `<nav aria-label="Admin">` per breakpoint; items are links with `aria-current="page"`.
- [ ] `aria-live="polite"` announces save/publish/role-change results.
- [ ] Focus moves to the panel `h1` on navigation; dialogs trap focus and restore it on close.
- [ ] All icon-only buttons have labels (already true for sign-out/theme).
- [ ] Status is never colour-only — always a word ("Draft", "Published").
- [ ] Smallest text ≥ 11 px; body ≥ 14 px; line-height ≥ 1.5 for prose.
- [ ] Visible focus ring on every interactive element (the global `:focus-visible` already covers this — do not remove it in new components).
- [ ] Reduced motion respected (already global); sticky/blur effects degrade gracefully.

### 5.13 Optional: a light admin theme

The public site supports light/dark; the dashboard is hard-forced dark. If editors work in daylight, offer both:

```css
[data-theme="light"] .admin-shell {
  color-scheme: light;
  --admin-canvas: #f7f8fb;
  --admin-chrome: #ffffff;
  --admin-panel: #ffffff;
  --admin-line: #e4e7ee;
  --admin-text: #10131a;
  --admin-text-muted: #5b6474;
  --admin-accent: #6d28d9;      /* darker accent for light surfaces */
  --admin-accent-ink: #ffffff;  /* 7.0:1 on #6d28d9 */
}
```

The `next-themes` provider is already mounted at the root, so this is a token override plus a toggle in the new user menu — no structural work.

### 5.14 Content model: make the dashboard worth opening

Today the dashboard edits six text fields and blog posts, while the homepage's persuasive content is hardcoded. Adding two or three small collections turns it into a tool the client actually needs:

| Collection | Fields | Where it renders |
| --- | --- | --- |
| `proof_stats` | `value, label, order` | Hero `500+ / Global / 2024` |
| `services` | `title, description, icon, order` | `ServicesSection`, service page |
| `testimonials` / `case_studies` | `name, role, quote, imageUrl, resultUrl` | `CaseStudiesSection` |
| `faqs` | `question, answer, order, page` | `FaqSection`, service page + JSON-LD `FAQPage` |
| `press_mentions` | `publication, logoUrl, url` | `PublicationBar` |

Generate `StructuredData` from settings + collections (Org name, `sameAs`, FAQs) instead of a static object, and add a `media` collection backed by Cloudinary for logos, post covers (`og:image`) and author avatars.

---

## 6. Prioritised roadmap

| Phase | Work | Effort | Impact | Risk |
| --- | --- | --- | --- | --- |
| **0 — Today** | `git rm --cached` the two stray files, `*.env` ignore rule, README revocation fix, `bg-brand text-white` → `text-brand-ink`, root `canonical`/OG fix, `sitemap.js`/`robots.js`, `not-found.jsx` | S | 🔥🔥🔥 | None |
| **1 — Shell** | `/admin` nested routes + `layout.jsx`, extract `AdminShell`, `usePathname` nav, single mobile nav, user menu, UI kit (`Button/Card/Field/Badge/Alert/Toast/Dialog/Skeleton/SaveBar`), focus management | M (1-2 d) | 🔥🔥🔥 | Medium (touches every panel) |
| **2 — Data & guardrails** | `useOverviewMetrics` + metric cards, settings into one page with one save, dirty guards + `beforeunload`, inline validation from shared limits, last-saved attribution | M (1-2 d) | 🔥🔥 | Low |
| **3 — Blog studio** | List with search/filter/cursor paging, body-on-demand API, editor split view + sticky actions + ⌘S/⌘↵, preview via shared `ArticleBody`, publish confirmation, autosave | M-L (2-3 d) | 🔥🔥🔥 | Medium |
| **4 — People** | Avatar/table/search/relative time, cursor pagination, role-change dialog, access-request queue | M (1 d) | 🔥🔥 | Low |
| **5 — Media & SEO surface** | Cloudinary uploads (logo, post covers), `og:image` per post, `img` in the sanitizer allow-list, social/search preview tabs | L (2-3 d) | 🔥🔥 | Medium |
| **6 — Hardening** | Rate limiting + alerts, revocation cache, `requestId` logging, Vitest + Playwright, CI (`lint`, `typecheck`, `build`, e2e) | M (2 d) | 🔥🔥 | Low |
| **7 — Polish** | ⌘K palette, light admin theme, charts for traffic (Vercel Analytics API), keyboard shortcuts overlay | M (2 d) | 🔥 | Low |

Recommended order rationale: phase 0 is pure risk removal (no product change); phase 1 multiplies the value of everything after it (every new panel gets the same primitives, links and a11y for free); phase 2 turns the dashboard from a form runner into an information tool; phase 3 is where the client spends their time.

---

## 7. How this review was verified

```powershell
# environment
node -v                       # v26.13.0 (README asks for Node 24 LTS — add "engines")
npm install --no-audit --no-fund   # 543 packages, 40s
npm run lint                  # exit 0, no warnings
npm run build                 # Next.js 16.4.6, 15 routes, compiled in 5.7s

# repo hygiene
git ls-files | Select-String "atlas|on package-lock"   # both files ARE tracked
git check-ignore -v atlas-credentials.env              # no match → not ignored

# SEO evidence (built output)
Select-String -Path .next\server\app\blog.html -Pattern 'canonical|og:url'
# → canonical/og:url = https://panelpr.com  (homepage, not /blog)

# dependency reality check
npm view lucide-react@1.83.0 version   # exists (latest is 1.83.0)
npm view next@16.4.6 version           # exists
```

Contrast ratios were computed from the token values in `globals.css` (WCAG 2.1 relative luminance), e.g. `#ffffff` on `#a78bfa` = 2.72, `#0a0d13` on `#a78bfa` = 7.15, `#a0a9b8` on `#111722` = 7.58.

Not verified (no credentials in this environment): live Google sign-in, MongoDB reads/writes, Cloudinary, Vercel Analytics. Those paths were reviewed statically only.

---

## 8. One-page summary for the client

> The site builds cleanly and the dashboard's security fundamentals are solid — server-side role checks, sanitized HTML, HttpOnly sessions and immediate role revocation. The gaps are process and product: two sensitive-looking files are committed, the documented revocation step no longer matches the code, the blog's SEO metadata points at the homepage, and the dashboard is a set of state-driven panels with no URLs, no unsaved-work protection and an "Overview" that contains no information about the site. Fixing the shell (routes, tokens, UI kit, save bar) and adding real overview data is roughly 3-4 days of work and changes the product from "a form that edits six fields" into a control room the team will use daily.

---

## 9. Implementation status

Implemented in this pass (dashboard-only design work, plus the non-design safety fixes):

| Item | Status | Where |
| --- | --- | --- |
| Stray/secret files untracked, `*.env` ignored | ✅ | `.gitignore` |
| README revocation procedure corrected | ✅ | `README.md` |
| Admin panels are real routes with titles | ✅ | `src/app/admin/{page,blog,site,users,no-access}` |
| Persistent shell, one nav surface, user menu, ⌘K palette | ✅ | `AdminShell.jsx`, `layout.jsx` |
| UI kit (`Button/Card/Field/Badge/Alert/Toast/Dialog/Skeleton/SaveBar/MetricCard/EmptyState`) | ✅ | `src/components/ui/` |
| Overview with real metrics, attention list, activity | ✅ | `Overview.jsx`, `src/lib/admin/metrics.js` |
| Settings: one page, one save, previews, inline validation | ✅ | `site/SiteSettingsForm.jsx` |
| Blog list with search/status filters + editor with ⌘S/⌘↵, publish confirmation, preview, dirty guard | ✅ | `blog/BlogList.jsx`, `blog/PostEditor.jsx`, `blog/RichTextEditor.jsx` |
| Users: avatars, search, filters, access requests, role dialog | ✅ | `users/UsersTable.jsx` |
| Admin contrast fixed (`text-brand-ink`) | ✅ | UI kit + admin pages |
| Blog list stops shipping article bodies; `status+updatedAt` index | ✅ | `src/lib/admin/blog.js` |
| Settings read path no longer deletes data; partial payloads merged | ✅ | `src/lib/admin/site-settings.js` |
| SEO: per-route canonical/OG, generated `og:image`, `sitemap.xml`, `robots.txt`, branded 404 | ✅ | `layout.jsx`, `blog/*`, `sitemap.js`, `robots.js`, `opengraph-image.jsx` |
| Session verified once per render | ✅ (per request) | `src/lib/admin/session.js` |
| Same-origin checks, sanitizer, role guards | ✅ | unchanged |
| Sign-in rate limiting | ⛔ not started (needs KV/Upstash) | — |
| `checkRevoked` removed / revocation cache | ⛔ still verifies with Firebase each request | — |
| Cloudinary media library (`/admin/media`), reusable images | ✅ needs `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | `src/lib/admin/media.js`, `src/lib/cloudinary/*`, `src/app/admin/media/*`, `src/components/media/MediaPickerDialog.jsx` |
| Post images: toolbar insert, cover image, `og:image`, CDN transforms, sanitizer allow-list | ✅ | `RichTextEditor.jsx`, `PostEditor.jsx`, `src/lib/admin/blog.js`, `blog/*` |
| Cursor pagination for users | ⛔ still `skip`-based | — |
| Autosave drafts | ⛔ deliberate: creates posts unexpectedly | — |
| Light admin theme | ⛔ tokens are ready (`--panel`, `--chrome`, …) but no toggle | — |
| Tests + CI | ⛔ no runner wired yet | — |

New files: `src/components/ui/*`, `src/components/ArticleBody.jsx`, `src/components/media/MediaPickerDialog.jsx`, `src/lib/format.js`, `src/lib/media/upload.js`, `src/lib/cloudinary/{shared,config}.js`, `src/lib/admin/{session,metrics,media,site-settings-shared}.js`, `src/app/admin/{layout,AdminShell,AdminSignIn,AdminBootScreen,Overview,error,loading,not-found}.jsx`, `src/app/admin/{site,blog,media,users,no-access}/**`, `src/app/api/admin/media/**`, `src/app/{sitemap.js,robots.js,not-found.jsx,opengraph-image.jsx}`.

Removed: `AdminPortal.jsx`, `AdminBlog.jsx`, `AdminUsers.jsx`, `on package-lock.json`.




