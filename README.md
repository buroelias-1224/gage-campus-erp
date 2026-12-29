# GAGE Campus ERP — Vercel + Supabase
1. Create a Supabase project. In SQL Editor run supabase/schema.sql once on a fresh project.
2. In Authentication settings disable public signups. Under Users create an email/password user (auto-confirm if appropriate). Copy its UUID.
3. Run `insert into public.erp_admins(user_id) values ('YOUR-USER-UUID');` in SQL Editor, replacing the placeholder.
4. Copy .env.example to .env.local and enter your project URL and publishable (or legacy anon) key. Never use a service-role key in Vite.
5. Run npm install and npm run dev locally. Sign in using the created email and password.
6. Push this folder to a GitHub repository. Import it in Vercel, choose Vite, build command npm run build, output dist. Set both VITE_ environment variables in Vercel and deploy.
7. Set Supabase Auth Site URL to the deployed Vercel URL. Test sign-in, record creation, editing, deletion, audit and access denial for non-admin users.

This is an admin-only starter MVP with generic record registers, not a fully integrated ERP. Field validation is currently client-side except for basic database constraints; add database-level business validation before production. No live Supabase or Vercel deployment has been tested. No existing SQLite data is migrated.
