# Setup

## 1. Supabase (free)
1. Create an account at supabase.com and a new project (region: Mumbai / ap-south-1).
2. SQL Editor: paste and run `supabase/migrations/0001_init.sql`, then `supabase/migrations/0002_hindi_and_categories.sql`, then `supabase/seed.sql`.
3. Project Settings > API: copy the Project URL, the `anon` key and the `service_role` key.
4. Authentication > URL Configuration: set Site URL to your website address and add `https://YOUR-DOMAIN/auth/callback` to Redirect URLs.
5. Authentication > Providers > Email: turn OFF "Allow new users to sign up" so nobody can register themselves.

## 2. Environment
Copy `.env.example` to `.env.local` and fill it in. `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` are secrets: never put them in frontend code or share them.

## 3. Run locally
```
npm install
npm run dev        # http://localhost:3000
```

## 4. Create the two admin accounts (one time, from your own computer)
```
node --env-file=.env.local scripts/create-admin.mjs "Sachin Soni" lotusonline11@gmail.com owner
node --env-file=.env.local scripts/create-admin.mjs "Nitin Soni" nitin-email@example.com editor
```
The password is typed at a hidden prompt (12+ characters). Owner can open every page; Editor cannot open Website Settings or manage import sources. Change the role in the command if you want Nitin to be an owner too.

## 5. Deploy on Vercel (free)
1. Push this folder to a private GitHub repository (`.env.local` is git-ignored).
2. vercel.com > New Project > import the repo > add the same environment variables > Deploy.
3. Set `NEXT_PUBLIC_SITE_URL` to your final address, then redeploy.
4. Domain: buy one (for example lotusonlineservices.in) and attach it in Vercel > Domains.

## 6. After deploying
- Admin: `https://YOUR-DOMAIN/admin`
- Dashboard > Website Settings: add business hours and the Google Maps link.
- Read and finalise the Privacy Policy / Terms text (`src/app/(site)/(legal)`), it is a draft.
- Optional scheduler for imports: `POST /api/import/run` with header `Authorization: Bearer <CRON_SECRET>` (Vercel Cron or GitHub Actions).
