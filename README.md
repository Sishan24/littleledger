# CambPri (grades 1-3)
1. Create a Supabase project. In the SQL editor run `supabase/schema.sql`.
2. Authentication settings: turn off new sign-ups. Add user `admin@school.invalid` (auto-confirm), then run `supabase/first_admin.sql`.
3. `npx supabase login`, `npx supabase link --project-ref YOUR_REF`, `npx supabase functions deploy accounts`
4. Copy `.env.example` to `.env`, add your project URL and anon (publishable) key.
5. `npm install && npm run dev`. Sign in with ID `ADMIN`.
6. Deploy on Vercel with the same two variables.

Use dummy data until the school has confirmed consent and data protection requirements.
