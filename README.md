# Panel PR

Marketing site and private admin dashboard for Panel PR — Google Knowledge Panels + Digital PR agency. Built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, **MongoDB**, and **Firebase Auth**. All-JavaScript (no TypeScript), App Router, Turbopack build.

## What's in the repo

| Area | What it is |
|------|-----------|
| `/` | Marketing homepage — 13 server-rendered sections |
| `/blog` | Public blog index — published posts only |
| `/blog/[slug]` | Article page — permanent redirects for renamed slugs |
| `/google-knowledge-panel-service` | Service landing page |
| `/shovon-ahmed` | Founder entity page |
| `/admin` | Private dashboard — Overview, Blog, Site content, Users, Media |
| `/api/admin/*` | Admin API: session, settings, blog, users, media |

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | `next@16.4.6` (App Router, Turbopack) |
| React | `19.3.0` |
| Styling | Tailwind CSS `4.3.3` over CSS custom-property design tokens |
| Icons | `lucide-react@1.83.0` |
| Theming | `next-themes@0.4.6` (dark default; light admin theme) |
| Data | `mongodb@7.9.1` direct driver |
| Identity | Firebase Auth + Firebase Admin session cookies |
| Content safety | `sanitize-html` allow-list on blog write and read |
| Observability | `@vercel/functions` `metric()` calls |
| Analytics | `@vercel/analytics` |

## Getting started

Requires **Node.js 24 LTS** (enforced via `engines` field) and npm.

```bash
# Install dependencies
npm install

# Copy env template and fill in real values
cp .env.example .env.local
# Edit .env.local: Firebase, MongoDB, Cloudinary (optional)

# Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The admin dashboard is at `/admin`.

### Environment variables (`.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Yes | Firebase web app API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Yes | Firebase auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Yes | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Yes | Firebase app ID |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Yes | Firebase Admin service-account JSON (single line, minified). **Keep secret — never commit.** |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `MONGODB_DATABASE_NAME` | Yes | Database name |
| `CLOUDINARY_URL` | No | Media library (preferred: `cloudinary://key:secret@cloud`) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | No | Cloudinary credentials (alternative to `CLOUDINARY_URL`) |
| `CLOUDINARY_UPLOAD_FOLDER` | No | Folder inside Cloudinary (default `panelpr/blog`) |

### Firebase setup

1. Create a Firebase project and enable **Authentication** → **Sign-in method** → **Google** (only provider).
2. Set **one account per email** in Firebase Authentication settings.
3. Add **every hostname** you sign in from to **Authorized domains**: `localhost`, your production domain (including the `www` variant if you use it), the `*.vercel.app` production alias, and each preview hostname used for testing. `localhost` is always authorized, so a missing production host only shows up after deployment.
4. Generate a **Service Account** key (Project settings → Service accounts → Generate new private key) and paste the minified JSON into `FIREBASE_SERVICE_ACCOUNT_JSON`.

### Provision the first administrator

From a trusted local machine:

```bash
npm run admin:bootstrap -- admin@example.com
```

This creates an active admin record in MongoDB if one does not already exist. There is no public admin signup endpoint — every administrator must be provisioned this way or have their role changed by an existing administrator.

## Available scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start Next.js dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint (zero warnings expected) |
| `npm run typecheck` | TypeScript check over JS (`tsc --noEmit`, `checkJs`) |
| `npm run test` | Vitest test suite |
| `npm run admin:bootstrap -- <email>` | Provision the first administrator |

## Admin dashboard

The dashboard is at `/admin`, dark-only by default (a light theme toggle is available in the user menu), and excluded from search engines. Every panel is a real URL (`/admin/blog`, `/admin/site`, `/admin/users`, `/admin/media`), so panels can be bookmarked and shared. `⌘K` / `Ctrl+K` opens the command palette.

| Route | Purpose |
|-------|---------|
| `/admin` | Overview — published/draft counts, people, last site save, items needing attention |
| `/admin/blog` | Post list with search, status filters, cursor pagination |
| `/admin/blog/new` | New post editor (`⌘S` saves draft, `⌘↵` publish) |
| `/admin/blog/[id]` | Edit an existing post |
| `/admin/site` | Brand, editable homepage sections, SEO metadata — one page, one save |
| `/admin/users` | Accounts, access requests, role changes (administrators only) |
| `/admin/media` | Cloudinary media library — upload, search, copy URLs, delete |
| `/admin/no-access` | Shown to signed-in accounts without a dashboard role |

The site editor stores homepage sections in the `site_settings` document.
Headings, descriptions, repeatable cards and lists can be edited and reordered;
service and entity cards use a shared Lucide icon picker, while showcase and
publication logos are selected from the Cloudinary media library. The homepage
has an editable publication name strip and a separate Digital PR logo section
with a title and link per entry. Pricing packages support a single Recommended
badge. Saving validates and publishes the complete content document together.

### Authentication & authorization

- Users sign in with Google via Firebase Auth. The ID token is exchanged for a **5-day, HTTP-only, SameSite=Lax session cookie** (`__panelpr_admin_session`).
- Authorization is evaluated from MongoDB on every request: `users.role` must be `admin` or `editor`. Setting `users.role` to `user` revokes dashboard access immediately.
- Session verification is cached per request (React `cache()`) and read paths use a 60-second in-memory revocation cache, so a single dashboard view makes at most one Firebase + MongoDB round-trip.
- Write paths always re-verify with Firebase (`checkRevoked=true`) for the strongest guarantees.
- **Rate limiting**: `POST /api/admin/session` is throttled — 5 attempts per IP per minute and 3 attempts per email per minute, returning `429` with `Retry-After`.
- **Force revocation**: When an administrator changes a user's role, the user's `sessionVersion` is bumped and cached sessions are invalidated, so the change takes effect within one cache TTL (60s).

### Blog

- Posts live in the `blog_posts` MongoDB collection.
- HTML content is sanitized on save **and** read (`sanitize-html` allow-list: `p`, `br`, `h2`–`h4`, `strong`, `em`, `ul`, `ol`, `li`, `a`, `blockquote`, `hr`, `figure`, `figcaption`, `img`; `img` `src` must be HTTPS).
- Slugs are unique; changing a slug adds the old value to `slugHistory` and issues a permanent redirect.
- Drafts are private to the admin API; only `status: "published"` posts appear on `/blog` and `/blog/[slug]`.
- The editor supports headings, emphasis, links, quotes, lists, images (`<figure>` with alt text), and cover images. `⌘S` saves a draft; `⌘↵` publishes with a confirmation summary.

### Media library

Requires Cloudinary credentials (`CLOUDINARY_URL` or separate key/secret). Images are uploaded signed from the browser directly to Cloudinary (never through the app server), catalogued in the `media_assets` MongoDB collection, and delivered with `q_auto,f_auto` on-the-fly resizing.

## Tests

```bash
npm run test
```

Vitest runs `src/**/*.test.js`. Current coverage:
- `validateBlogPost` — title/excerpt/content limits, status validation, slug generation, HTML sanitization and block normalisation (`div` → `p`, `h1` → `h2`, styled spans → `strong`/`em`/`u`)
- `validateSiteSettings` — required fields, length limits, logo URL validation, partial payloads
- `isSameOriginRequest` — direct hosts, Vercel/proxy headers, custom domains and cross-site rejection
- `describeSignInError` — Firebase sign-in failure codes (`auth/unauthorized-domain`, blocked pop-ups, API-key referrer restrictions, missing public config)

## Security notes

- `admin.json` (Firebase Admin service-account key), `.env`, and `.env.bak` are **gitignored** and must never be committed. Rotate any credential that may have touched disk before this project was reviewed.
- Admin routes enforce server-side role checks on every request, `Origin`-must-match-host CSRF protection, body-length and JSON-parse guards, and distinct `401` vs `403` responses.
- Session cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- The `admins` collection is used only to provision the first administrator; `users.role` is the live authorization source.

## Deploy on Vercel

Connect the repository to [Vercel](https://vercel.com). Add all environment variables from `.env.example` (except `.env.bak` and `admin.json`, which are local-only). The project builds with Turbopack and deploys 27 routes (15 pages + 12 API routes).

```bash
vercel --prod
```

### Sign-in fails on Vercel but works on localhost

Google sign-in needs three things that only exist in the deployed environment. Check them in this order — the sign-in screen now prints the exact `auth/*` error code under the message:

1. **Firebase authorized domains** — Firebase Console → Authentication → Settings → Authorized domains must contain **every hostname you open `/admin` on**: the production domain, `panelpr.vercel.app`, and each preview host (`<project>-<hash>-<scope>.vercel.app`). Wildcards are not supported, so either sign in on the production alias or add the preview host. Missing hosts fail with `auth/unauthorized-domain` (`localhost` is always authorized, which is why local sign-in works).
2. **Public env vars exist at build time** — `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID` are inlined into the client bundle during the build. Adding or changing them in Vercel requires a **new deployment** (redeploy, don't just restart). Missing values surface as “The Firebase web configuration (NEXT_PUBLIC_FIREBASE_*) is missing from this deployment.”
3. **API key restrictions** — if the key in Google Cloud Console has HTTP-referrer restrictions, the production domain must be listed; otherwise sign-in fails with `auth/requests-from-referer-…-are-blocked`.

Server-side sign-in (`POST /api/admin/session`) also needs `FIREBASE_SERVICE_ACCOUNT_JSON` (the same Firebase project as the web app), `MONGODB_URI` and the database name. MongoDB Atlas must allow Vercel's IPs (Atlas → Network Access → `0.0.0.0/0` or the Vercel integration); otherwise sign-in fails with “Your account could not be saved.”

Verify a deployment from the outside:

```bash
# 401 = server env + Firebase Admin are healthy (you are simply not signed in)
curl -i https://<your-deployment>/api/admin/session

# 400 = Origin check passed (body validation is the next step); 403 = host/origin mismatch
curl -i -X POST https://<your-deployment>/api/admin/session \
  -H "Origin: https://<your-deployment>" -H "Content-Type: application/json" -d '{}'
```

Finally, make sure the custom domain actually points at Vercel (DNS `A`/`CNAME`, or the Vercel project's Domains tab shows “Valid Configuration”). A domain still served by another host — for example Hostinger answers with `server: hcdn` — returns that host's response, so `/admin` never reaches this app.

## Project structure

```
src/app/              App Router routes (public pages, admin pages, API routes)
src/app/api/admin/    Admin API: session, settings, blog, users, media
src/components/       Shared UI: header, footer, structured data, theme toggle
src/components/sections/ 13 homepage Server Components
src/components/ui/    UI kit: Button, Card, Field, Badge, Alert, Toast, Dialog, Skeleton, SaveBar, MetricCard
src/components/media/ Media picker dialog
src/context/          AuthContext + AuthProvider (client session state)
src/lib/admin/        session guard, request auth, blog, site settings, media, metrics
src/lib/firebase/     admin (server), client (browser), identity checks
src/lib/users/        registration, role assignment, listing, session versioning
src/lib/              mongodb connection, formatting, Cloudinary config, media upload
scripts/              bootstrap-admin.mjs (provision first admin)
tests/mocks/          Vitest module mocks (server-only, next/cache)
```

## Documentation

See `docs/project-review.md` for the full project review, security findings, and the remaining roadmap.
