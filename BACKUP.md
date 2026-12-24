# Backup and recovery
- **Automatic:** the Supabase free plan has no downloadable daily backups. The Pro plan includes them; consider it once the business depends on the site.
- **Manual (monthly):** run `pg_dump "<connection string from Project Settings > Database>" > lotus-backup.sql` and keep the file in two places.
- **Files (PDF/images):** Supabase > Storage > buckets `images` and `documents`. Download periodically.
- **Code:** lives in your private GitHub repository.
- **Recovery:** create a new Supabase project, run `0001_init.sql`, restore the dump with `psql`, update environment variables in Vercel, redeploy.
