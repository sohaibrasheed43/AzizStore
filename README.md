# Aziz Mart

A Next.js storefront and admin panel for Aziz Mart. Supabase provides authentication, PostgreSQL, row-level security, and product-image storage. There is no Docker or separately hosted API server.

## Run locally

Requirements: Node.js 20 or newer and npm.

```powershell
npm install
Copy-Item .env.example .env.local
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` using the Supabase project's API settings, then:

```powershell
npm run dev
```

Open http://localhost:3000. Without Supabase credentials, development uses the browser-only demo store; configured builds use Supabase as the source of truth.

## Set up Supabase

1. Create a Supabase project.
2. In **SQL Editor**, run [`supabase/schema.sql`](./supabase/schema.sql).
3. In **Authentication → Users**, create the owner's user. Disable public sign-ups after creating it.
4. Authorize that user as an admin by running this query with the owner's email:

   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'owner@example.com'
   on conflict (user_id) do update set email = excluded.email;
   ```

5. To load the starter catalogue, set the project URL and **service_role secret key** in the current PowerShell session and run the seeder:

   ```powershell
   $env:SUPABASE_URL = 'https://your-project.supabase.co'
   $env:SUPABASE_SERVICE_ROLE_KEY = 'your-service-role-secret'
   npm run db:seed
   Remove-Item Env:SUPABASE_SERVICE_ROLE_KEY
   Remove-Item Env:SUPABASE_URL
   ```

   The seeder creates categories, products, deals, settings, coupons, and sample reviews. It does not create sample orders. Never put the service-role key in `.env.local`, GitHub, client-side code, or Vercel.

6. Put the **project URL** and **anon/publishable key** in `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The schema's RLS policies are required; do not expose a service-role key to the site.

The admin signs in at `/admin/login` with the Auth user created above. Orders, inventory, coupons, settings, and approved reviews are stored in Supabase; checkout calculates prices and adjusts stock in one database transaction. Product uploads use the `product-images` Storage bucket created by the schema.

## Push to GitHub

Run these commands from this project directory. Create an empty repository on GitHub first, then replace the URL with its HTTPS or SSH URL:

```powershell
git add .
git commit -m "Prepare Aziz Mart for Supabase and Vercel"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

`.env.local` and other `.env*` files are ignored by Git; `.env.example` contains placeholders only.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository.
2. Keep the detected **Next.js** framework and the default build settings.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables** for Production (and Preview if desired). Use the same public values as local development, never the service-role key.
4. Deploy. Vercel will build the app and redeploy on future pushes to `main`.

If you use Supabase Auth email confirmation, configure the site's Vercel URL under **Supabase → Authentication → URL Configuration** as the Site URL and add your Vercel domains to the redirect allow list.

## Project map

| What | Location |
| --- | --- |
| Shop and admin UI | `app/`, `components/` |
| Store state and Supabase data adapter | `lib/store.ts`, `lib/api.ts` |
| Database schema, RLS, checkout RPCs | `supabase/schema.sql` |
| Starter catalogue seeder | `scripts/seed-supabase.ts` |
| Storefront content | `lib/seed.ts` |
| Heap image tools | `scripts/heap-cutout.mjs`, `scripts/heap-layout.mjs` |
