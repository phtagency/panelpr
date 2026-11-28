Panel PR's marketing site, built with [Next.js](https://nextjs.org), JavaScript and Tailwind CSS.

## Getting Started

Requires Node.js 24 LTS and npm.

Run the development server from the project directory:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

The home page is composed from reusable sections in `src/components/sections/`. Edit those components to update the site.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Admin dashboard

The admin dashboard is available at `/admin`. It uses Firebase Authentication
with Google sign-in only, then exchanges the Google ID token for a five-day,
HTTP-only session cookie verified with the Firebase Admin SDK. Access is
restricted server-side to active administrator records in MongoDB. A verified
Google email must be provisioned before sign-in; the first successful login
binds that record to its Firebase user ID.

1. Copy `.env.example` to `.env.local` (or `.env`) and fill in the Firebase Web
   app values, Firebase Admin service-account JSON, and MongoDB connection
   settings.
2. Enable Google as the only sign-in provider in Firebase Authentication.
3. Configure Firebase Authentication to use one account per email.
4. Add a Firebase Admin service-account JSON value to
   `FIREBASE_SERVICE_ACCOUNT_JSON`. Keep this secret out of source control.
5. Add the MongoDB connection string to `MONGODB_URI` and the database name to
   `MONGODB_DATABASE_NAME`.
6. Provision each administrator from a trusted local machine:

   ```bash
   npm run admin:bootstrap -- admin@example.com
   ```

   The command creates an active admin record only if one does not already
   exist. There is no public admin signup endpoint. An administrator's role is
   the authority for access: set `users.role` to `user` in MongoDB (or use
   **Users → Change role**) to revoke dashboard access immediately. The legacy
   `admins` collection is only used to provision the very first administrator
   and is not consulted afterwards.
7. Add the local and production app domains to Firebase Authentication's
   authorized domains.

### Dashboard structure

| Route | Purpose |
| --- | --- |
| `/admin` | Overview: published/draft counts, people, last site save and items that need attention |
| `/admin/blog` | Post list with search and status filters |
| `/admin/blog/new` | New post editor (`⌘S` saves a draft, `⌘↵` opens publish) |
| `/admin/blog/<id>` | Edit an existing post |
| `/admin/site` | Brand, homepage copy and SEO metadata — one page, one save |
| `/admin/users` | Accounts, access requests and role changes (administrators only) |
| `/admin/no-access` | Shown to signed-in accounts without a dashboard role |

`⌘K` / `Ctrl+K` opens the command palette, and every panel is a real URL so it
can be bookmarked and shared. Admin pages are dark-only and excluded from search
engines; unsaved changes trigger a browser warning before you leave.

The dashboard saves site name, logo URL, homepage hero copy, browser title and
meta description to the MongoDB `site_settings` collection. The site header,
homepage hero and root-page metadata read those saved values. Logo URLs may be
site-relative paths or HTTPS URLs; file uploads require a separate storage
provider.

The dashboard's **Blog posts** section lets administrators create drafts,
publish, edit, and delete articles with formatted headings, emphasis, links,
quotes, and lists. Article slugs can be customized; changing a slug permanently
redirects earlier URLs to the latest address. Published articles appear at
`/blog` and `/blog/<slug>`, while drafts remain private to the admin API. Blog
content is stored in the MongoDB `blog_posts` collection.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
