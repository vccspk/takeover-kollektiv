# Takeover Kollektiv

<img width="2880" height="1620" alt="Takeover Kollektiv homepage" src="https://github.com/user-attachments/assets/11dfe69f-e36d-4654-9ee4-c1491e75dc2b" />

Website for Takeover Kollektiv, a rave collective based in Aschaffenburg that
throws techno parties at changing locations across Germany. The site lists
upcoming events, keeps a photo gallery and a news feed, runs in German and
English, and ships with an admin panel the crew uses to publish everything.

Live at [takeoverkollektiv.vercel.app](https://takeoverkollektiv.vercel.app).

## What it does

- **Events**: listing with grid and list views, filters, and a detail page per event with line-up, door times, prices and a countdown
- **Gallery**: images uploaded to ImageKit, added and removed from the admin panel
- **News**: posts with cover images
- **Two languages**: German (default) and English, picked from the URL path
- **Admin panel**: password login, then create/edit/delete for events, news and gallery
- **SEO**: per-page metadata, JSON-LD for the organization and every event, sitemap, Open Graph images

## Stack

| Layer     | Choice                                            |
| --------- | ------------------------------------------------- |
| Framework | Next.js 15 (App Router), React 19, React Compiler |
| Language  | TypeScript                                        |
| Styling   | Tailwind CSS 4                                    |
| Motion    | Framer Motion, Lenis for scrolling                |
| Backend   | [Convex](https://www.convex.dev/)                 |
| Images    | ImageKit                                          |
| Forms     | React Hook Form, Sonner for toasts                |
| Hosting   | Vercel, with Analytics and Speed Insights         |

## Running it

Node 20 or newer, and pnpm.

```bash
git clone https://github.com/whit33th/takeover-kollektiv.git
cd takeover-kollektiv
pnpm install
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable                            | Where it comes from                             |
| ----------------------------------- | ----------------------------------------------- |
| `CONVEX_DEPLOYMENT`                 | Written automatically by `npx convex dev`       |
| `NEXT_PUBLIC_CONVEX_URL`            | Written automatically by `npx convex dev`       |
| `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY`   | ImageKit → Developer Options → API Keys         |
| `IMAGEKIT_PRIVATE_KEY`              | ImageKit → Developer Options → API Keys         |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | ImageKit → URL Endpoints                        |
| `ADMIN_PASSWORD`                    | You choose it, and type it on `/admin/auth`     |
| `ADMIN_SESSION_SECRET`              | Random 32 bytes; signs the admin session cookie |
| `ADMIN_API_KEY`                     | Random 32 bytes; authorises writes to Convex    |

Generate the two secrets:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`ADMIN_API_KEY` also has to be set on the Convex deployment, to the same value:

```bash
npx convex env set ADMIN_API_KEY <the same value>
```

`ADMIN_SESSION_SECRET` and `ADMIN_API_KEY` are server-only. Prefixing either
with `NEXT_PUBLIC_` ships it to every visitor.

Then:

```bash
pnpm dev     # Next.js on :3000 plus convex dev
pnpm build   # production build
pnpm start
```

## Layout

```
takeover-kollektiv/
├── app/
│   ├── [lang]/            # localized routes
│   │   ├── about/
│   │   ├── admin/         # admin dashboard
│   │   ├── events/        # listing and event pages
│   │   ├── gallery/
│   │   ├── news/
│   │   └── legal/
│   └── api/               # admin auth, admin mutations, ImageKit
├── components/
│   ├── Containers/
│   ├── Providers/
│   ├── SEO/
│   └── UI/
├── convex/                # schema, queries, mutations
├── dictionaries/          # de.json, en.json
├── lib/                   # club info, i18n, date and format helpers
└── public/
```

## How admin writes are authorised

Reads are public. Events, news and gallery are public site content, fetched
straight from Convex over its websocket.

Writes are not. The browser never holds a credential that can modify the
database; every mutation takes this path:

```
admin UI  ──useAdminMutation()──▶  POST /api/admin/mutate
                                         │  verifies the HttpOnly admin_session cookie
                                         │  rejects any function outside its whitelist
                                         ▼
                                   Convex mutation
                                         │  adminMutation() checks ADMIN_API_KEY
                                         ▼
                                     database
```

- `middleware.ts` gates the `/admin` **pages**.
- `/api/admin/mutate` gates the **writes**, and is the only route that knows
  `ADMIN_API_KEY`. Its whitelist stops a caller naming an arbitrary Convex
  function.
- `convex/adminAuth.ts` wraps every mutation, so the database rejects writes
  even when someone calls the deployment URL directly.
- The ImageKit routes (`/api/imagekit/*`) issue upload credentials and delete
  files, so they check the same cookie. The middleware matcher skips `/api`,
  so those routes verify the session themselves.
- `/api/admin/login` allows 5 attempts per IP per 10 minutes.

## Contact

Public details live in `lib/data/club-info.ts`.

- info@takeover-kollektiv.com
- +49 176 41072912

- [Instagram](https://www.instagram.com/takeover.kollektiv_/)
- [TikTok](https://www.tiktok.com/@takeover.kollektiv)
- [WhatsApp](https://chat.whatsapp.com/EMPWHDQxMk2DRucZ0evSYQ)
- [Linktree](https://linktr.ee/takeoverkollektiv)

## License

Private and proprietary.
