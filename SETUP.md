 # CampusHub setup: Firebase Hosting + Supabase + Gemini

## 1. Run locally

Use Node 20+. In PowerShell, use the `.cmd` npm wrapper if script execution blocks `npm`:

```powershell
copy .env.example .env.local
npm.cmd install
npm.cmd run dev
```

Mock mode is enabled by default and stores data only in memory. Configure Supabase below to share profiles, opportunities, and uploaded images across users.

## 2. Configure Supabase

1. Create a Supabase project. In **Authentication → Sign In / Providers**, enable Email. For a demo, email confirmation can be disabled; otherwise new users must confirm their email before signing in.
2. Copy the project URL and publishable key (`sb_publishable_...`) from **Project Settings → API Keys** into `.env.local`:
   ```dotenv
   VITE_USE_MOCKS=false
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_...
   ```
   Never use the secret/service-role key in the browser or in `.env.local`.
3. From the project folder, apply the database migration:
   ```powershell
   npx.cmd supabase login
   npx.cmd supabase link --project-ref <project-ref>
   npx.cmd supabase db push
   ```
   The migrations create the tables and row-level security policies, the public profile discovery function, the `event-images` storage bucket, and the Realtime publication for opportunity changes. They allow JPEG images on any opportunity type. If you already applied earlier migrations, run `npx.cmd supabase db push` again to apply the image policy and enable live opportunity updates.
4. Save `.env.local`, then restart the local Vite server so it reloads those values:
   - In the VS Code terminal running the app, press **Ctrl+C**.
   - Run `npm.cmd run dev` from the project folder again.
   - Open the local URL printed in the terminal (usually `http://localhost:5173`).
   If the app was not running, just run `npm.cmd run dev` once. New accounts are students and must opt in to appear in **Find People**. Their email, age, goal, and resume are not included in the public directory.
5. To grant admin access, first register the admin account, then run this in the Supabase SQL Editor (replace the email):
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'admin@example.com';
   ```

Profile and resume data are private to each account. A user's profile appears in another signed-in user's **Find People** directory only if that user checked the discovery opt-in; directory changes refresh about every 15 seconds while the page is open. Public opportunities update through Supabase Realtime, with a 30-second refresh as a fallback.

To verify image publishing, sign in, open **Add Opportunity**, choose any opportunity type, select a JPEG up to 5 MB, complete the required fields, and publish. Confirm the image appears in the public feed. To verify it is shared, open the site in another browser or sign in as another user. If you see only demo data, check that `VITE_USE_MOCKS=false` is saved in `.env.local`.

## 3. Enable CampusBuddy Gemini chat

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/).
2. In **Supabase → Edge Functions → Secrets**, set `GEMINI_API_KEY`. The default model is `gemini-4-hydrogen`. To use Flash instead, set `GEMINI_MODEL=gemini-3.8-flash` (or `gemini-3.5-flash-lite`).
3. Deploy the chat function:
   ```powershell
   npx.cmd supabase functions deploy campus-buddy
   ```

The Gemini key stays server-side. CampusBuddy receives the signed-in user's prompt, limited profile matching context, current public opportunities, and opt-in directory metadata. Do not send passwords or other sensitive information in chat. The function limits each user to 20 messages per minute.

## 4. Publish opportunities with JPEGs

1. Sign in. To publish an event as an admin, open **Admin → Publish an event**; otherwise, use **Add Opportunity** in the navigation.
2. Choose any opportunity type, fill in its details, and optionally select a JPEG up to 5 MB.
3. Publish. The opportunity and its image appear in the public campus feed; images are served from the public `event-images` bucket. Non-admin users can submit opportunities; only admins can edit or delete posts.

Images are retained until each event's `ends_at` time. The hourly cleanup removes them within about an hour after the end time. To enable it:

1. Deploy the cleanup function:
   ```powershell
   npx.cmd supabase functions deploy cleanup-event-images
   ```
2. In **Supabase → Edge Functions → Secrets**, set a random `CRON_SECRET`. Enable the `pg_cron`, `pg_net`, and `vault` extensions, then save the cleanup secret, function URL, and publishable API key in Vault from the SQL Editor:
   ```sql
   select vault.create_secret('<same CRON_SECRET>', 'event_image_cleanup_secret');
   select vault.create_secret(
     'https://<project-ref>.supabase.co/functions/v1/cleanup-event-images',
     'event_image_cleanup_url'
   );
   select vault.create_secret('<SUPABASE_PUBLISHABLE_KEY>', 'event_image_publishable_key');
   ```
3. In the SQL Editor, schedule an hourly cleanup:
   ```sql
   select cron.schedule(
     'cleanup-expired-event-images',
     '0 * * * *',
     $$
     select net.http_post(
       url := (select decrypted_secret from vault.decrypted_secrets where name = 'event_image_cleanup_url'),
       headers := jsonb_build_object(
         'Content-Type', 'application/json',
         'apikey', (select decrypted_secret from vault.decrypted_secrets where name = 'event_image_publishable_key'),
         'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'event_image_cleanup_secret')
       ),
       body := '{}'::jsonb
     );
     $$
   );
   ```
   The cleanup job removes JPEG objects after the event end time and clears the image reference; the public event post itself remains.

## 5. Deploy the site to Firebase Hosting

Firebase Hosting serves the built frontend; Supabase continues to provide auth, database, storage, and Edge Functions.

1. Create a Firebase project and install/sign in to the Firebase CLI:
   ```powershell
   npm.cmd install -g firebase-tools
   firebase.cmd login
   firebase.cmd use --add
   ```
2. Set the production Supabase values in the build environment (`.env.local` is used if building locally), then build and deploy:
   ```powershell
   npm.cmd run build
   firebase.cmd deploy --only hosting
   ```
   [firebase.json](./firebase.json) already publishes `dist` and rewrites SPA routes. Vite embeds `VITE_*` values at build time, so rebuild after changing them.

## Troubleshooting

- **Changes do not appear for other users:** check that `VITE_USE_MOCKS=false`, `.env.local` has the correct Supabase URL/publishable key, the migration was pushed, and the server was restarted.
- **“Supabase is not configured”:** add the two `VITE_SUPABASE_*` values to `.env.local`.
- **Gemini says it is not configured:** check `GEMINI_API_KEY` in Edge Function secrets and redeploy `campus-buddy`.
- **A user cannot see another profile:** the profile owner must opt in to **Show me in Find People**; profiles do not appear on the public landing page.
- **`firebase`/`npm` is blocked in PowerShell:** use `firebase.cmd`, `npm.cmd`, and `npx.cmd`.

