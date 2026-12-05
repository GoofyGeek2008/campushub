# CampusHub

Student Opportunity & Skill Matching Hub: match a student profile or resume with opportunities, explain the match, show deadlines.

## Run it

```bash
copy .env.example .env.local
npm.cmd install
npm.cmd run dev              # http://localhost:5173
```

Needs Node 20+. Mock mode (`VITE_USE_MOCKS=true`) needs no backend. Follow [SETUP.md](SETUP.md) to apply the Supabase migration and switch `VITE_USE_MOCKS=false`.

**Mock logins:** in mock mode, any email + any password gives a demo student. Type `admin` as the email for admin screens. Mock data resets on page reload.

Supabase, Gemini, and Firebase setup: see [SETUP.md](SETUP.md).

## Layout

```
src/
  App.jsx              state and navigation
  screens/             one file per screen
  components/          shared UI
  hooks/  lib/         motion, countdown timer, utils, link validation, .ics
  services/
    index.js           the only data import used by the UI
    mockService.js     in-memory implementation
    supabaseService.js Supabase Auth, Database, Storage, and Edge Function adapter
    types.js           data shapes (the contract)
```

## Changes to the prototype's service contract

- Sign-in takes an **email** (the prototype used a username). Signature stays `signIn(identifier, password)`.
- New profile fields: `email`, `linkedin_url`, `instagram_url`, `interest_tags`. `interests` still holds the interest groups.
- New methods: `getResume`, `getHypes`, `toggleHype`, `resetHypes`, `getPeople`, `updateOpportunity`.

## Status

| Area | State |
|---|---|
| UI, filters, sorting, countdowns, .ics, link validation | Working |
| Mock mode | In-memory demo data; resets on reload |
| Supabase mode | Auth, profiles, resumes, opportunities, hypes, history, admin settings, opt-in people directory |
| CampusBuddy | Gemini 4 Hydrogen by default; Gemini Flash models configurable server-side |
| Event images | JPEG uploads to Supabase Storage; scheduled cleanup after the event ends |
| Production setup | Apply Supabase migrations, deploy Edge Functions, and configure secrets as described in `SETUP.md` |

## Hype rules (assumed, please confirm)

One hype per user per opportunity; clicking again removes it. Counts are public; only signed-in users can hype. Closed opportunities cannot receive new hypes. Counts refresh every 15 s. Admin can reset all. Starting counts in mock mode are invented demo data.

## AI tools and third-party components used

Check this list before submitting and remove anything your team did not use.

- Gemini Canvas, Claude, GitHub Copilot: prototype and code assistance
- Gemini API (`gemini-embedding-001`, a Gemini Flash model): planned, not yet called
- React, ReactDOM, Vite, @vitejs/plugin-react, Tailwind CSS, PostCSS, Autoprefixer
- Inline SVG icons from the prototype (replacements for lucide-react; the flame icon is Lucide-style, ISC licence)
- Space Grotesk via Google Fonts
- Firebase Hosting; Supabase (planned)

All demo people, organisations and links in `mockData.js` are placeholders.
