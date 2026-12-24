# Testing report (honest)

## Verified
| Area | How | Result |
|---|---|---|
| TypeScript check | `npx tsc --noEmit` | Pass (0 errors) |
| Production build | `npm run build` (Next.js 16.5.3 Turbopack) | Pass — all public & new admin routes built (`/admin/categories`, `/admin/audit`, `/admin/users`, `/admin/updates/[id]/preview`) |
| Automated unit tests | `npm test` (`node --test tests/*.test.ts`) | Pass — 31/31 tests (status/UTC timezone, slugify/dates, Google Maps embed sanitizer, bilingual/i18n parity, RSS/Atom parser + SSRF guard, magic-byte upload sniffer, 35-service catalogue integrity) |
| ESLint | `npm run lint` | 0 errors in `src/` (fixed React Compiler purity/static-components errors in `src/app/admin/(panel)/page.tsx`) |
| Public routes (prior check) | HTTP requests | Respond as expected |
| Hindi/English switch (prior check) | Browser (Playwright) | Works |
| Admin gate (prior check) | HTTP | Admin routes redirect to login when logged out |
| Migration `0001_init.sql` and seed (prior check) | PostgreSQL 16 (auth/storage stubbed) | Pass |
| Row-level security (prior check) | SQL tests per role | Pass |

## NOT verified (needs your Supabase project)
- Running new migration `supabase/migrations/0002_hindi_and_categories.sql` on a live PostgreSQL / Supabase instance
- Admin login with real Supabase Auth, creating accounts via `/admin/users`, password reset email
- Category management CRUD (`/admin/categories`), Audit Log filtering (`/admin/audit`)
- Add / edit / preview / publish / unpublish / delete updates with full Hindi content
- Image and PDF upload/removal to Supabase Storage (including service card images)
- Enquiry form saving into the database
- Public listing, filters, sorting, "Closing Soon", search, and detail pages against real rows
- Live Google Maps embed rendering in a browser (iframe depends on external Google network)
- RSS importer against a live official feed (e.g., PIB / RBI / SEBI — verify terms/robots.txt first)
- Real phones, Safari, Edge, iPhone; Lighthouse/performance
- Hindi text review by a native reader

## Known gaps / Owner-supplied items
- **Real shop photos & original logo file:** the logo is still reconstructed from a photo; replace `public/logo*.svg` and add shop photos if you get originals from the sign-painter/photographer.
- **Privacy / Terms text:** still a draft; review before launch.
- Rate limiting is in memory (per server instance); use Redis/Upstash for strict multi-instance limits.
- CSRF: Next.js Server Actions check the Origin header; no extra token is added.
- Scheme/vacancy content starts empty by design until the owner publishes items.
