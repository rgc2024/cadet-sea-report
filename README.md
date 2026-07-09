# Cadet Sea Report ⚓

Anonymous, moderated maritime ship reviews by cadets and mariners. Search a
vessel by name or IMO, read what pay, safety, training, workload, and quality of
life were really like aboard, and submit your own verified review.

This repository is a working **MVP**. It runs **immediately with built-in mock
data and a demo sign-in** — no database or accounts required to see it working.
Supabase (database + auth + file storage) and a real vessel-data provider are
wired in cleanly so you can switch them on later.

---

## 1. What you need (all free to start)

| Tool | Why | Link |
| --- | --- | --- |
| **Node.js 20+** | Runs the app on your computer | https://nodejs.org (download the "LTS" version) |
| **GitHub account** | Stores your code | https://github.com |
| **Vercel account** | Hosts the live website (free tier) | https://vercel.com |
| **Supabase account** | Database + login (only when you're ready) | https://supabase.com |

You do **not** need Supabase or any paid API to run the MVP. No paid services
are used.

---

## 2. Run it on your computer (5 minutes)

1. **Install the tools** above (just Node.js for now).
2. Open a terminal in this project folder.
3. Install the project's building blocks:
   ```bash
   npm install
   ```
4. Start the site:
   ```bash
   npm run dev
   ```
5. Open **http://localhost:3000** in your browser. You should see the homepage
   with ships and reviews already filled in (mock data).

> Stop the server anytime with `Ctrl + C` in the terminal.

---

## 3. Try every feature (no setup needed)

The MVP ships with demo data and a demo sign-in so you can click through the
whole product:

- **Homepage** (`/`) — search, top-rated ships, recent reviews.
- **Search** (`/ships`) — filter by flag, ship type, company.
- **Ship profile** (`/ships/<IMO>`) — specs, Cadet Shipping Score, Overall
  Mariner Score, pay summary, anonymous reviews.
- **Companies** (`/companies`) — aggregated company scores.
- **Log in / Sign up** (`/login`) — create a demo account, or click
  **"Sign in as demo admin"** to test moderation.
- **Get verified** (`/verify`) — submit a (placeholder) verification request.
- **Write a review** (`/review/new`) — only available after you're logged in and
  verified/pending. Reviews go to the moderation queue.
- **Admin dashboard** (`/admin`) — sign in as the demo admin to approve, reject,
  edit, or flag reviews and verification requests.
- **Legal/info** — `/guidelines`, `/privacy`, `/terms`, `/about`, `/advertise`.

> How to test the review flow end-to-end: open `/login` → "Sign in as demo
> admin" (admin is auto-verified) → `/review/new` → submit a review → open
> `/admin` → approve it → see it appear on the ship's profile page.

---

## 4. Project structure

```
src/
  app/                 Pages (Next.js App Router)
    page.tsx           Homepage
    ships/             Search, ship profiles, "suggest a ship"
    review/            Submit review + confirmation
    companies/         Company list + profile
    login/ verify/ admin/   Auth, verification, moderation
    guidelines/ privacy/ terms/ about/ advertise/   Static pages
  components/           Reusable UI (Header, Footer, cards, badges…)
  lib/
    types.ts           All data shapes (mirror the database tables)
    scoring.ts         Cadet Shipping Score + Overall Mariner Score
    moderation.ts      Auto-flagging for privacy/safety
    format.ts          Display helpers (role labels, currency…)
    auth.ts            Demo sign-in (swap for Supabase Auth later)
    data/
      mock.ts          Seed data (ships, companies, reviews)
      store.ts         In-memory store (swap for Supabase later)
      repository.ts    The ONLY place the app reads/writes data
    actions/           Server actions (forms): auth, reviews, verification, moderation
    vessel/            vesselLookupProvider abstraction (mock now, real API later)
supabase/
  migrations/0001_init.sql   Database schema for when you add Supabase
.env.example                 Environment variables (copy to .env.local)
```

**Why it's built this way:** every page reads data through
`src/lib/data/repository.ts`. Today that file uses in-memory mock data. To go
live with a real database, you only reimplement that one file (and `auth.ts`)
against Supabase — the pages don't change.

---

## 5. Environment variables

The MVP needs **none**. When you add Supabase, copy `.env.example` to
`.env.local` and fill it in:

```bash
cp .env.example .env.local
```

| Variable | What it's for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase key (browser-safe) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only admin key — never share/commit |
| `CREDENTIAL_HASH_SALT` | Long random string used to hash credential numbers |
| `VESSEL_PROVIDER` | Keep `mock` for now |

> Never commit `.env.local`. It's already in `.gitignore`.

---

## 6. Add the database later (Supabase)

1. Create a project at https://supabase.com.
2. Go to **SQL Editor → New query**, paste the contents of
   `supabase/migrations/0001_init.sql`, and click **Run**.
3. Copy your keys from **Project Settings → API** into `.env.local`.
4. Reimplement `src/lib/data/repository.ts` and `src/lib/auth.ts` to call
   Supabase (the function names and return types stay the same).

---

## 7. Deploy to the internet (Vercel)

1. Push this project to a GitHub repository.
2. Go to https://vercel.com → **Add New… → Project** → import your repo.
3. Framework preset will auto-detect **Next.js**. Click **Deploy**.
4. (Later) Add your environment variables under **Project → Settings →
   Environment Variables**, then redeploy.

That's it — Vercel gives you a live URL.

---

## 8. Useful commands

```bash
npm run dev      # run locally at http://localhost:3000
npm run build    # production build (also type-checks)
npm run start    # run the production build
npm run lint     # check code style
```

---

## 9. MARAD vessel catalog (Find Your Ship)

The vessel catalog is preloaded from the official **MARAD U.S.-Flag Fleet
List** PDF, so cadets pick their ship from a searchable list instead of typing
freetext.

**How the import works**

1. `scripts/extract_marad_pdf.py` parses the MARAD PDF (requires Python +
   `pdfplumber`), validates every IMO number (7-digit check digit), normalizes
   Y/N columns to booleans, and writes a clean intermediate file to
   `data/marad_fleet.json`:

   ```bash
   python3 scripts/extract_marad_pdf.py "path/to/US FLAG FLEET LIST.pdf" data/marad_fleet.json
   ```

2. `scripts/import-marad.mjs` upserts that JSON into the `ships` table and
   reports how many vessels were **added / updated / skipped / failed**:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
     node scripts/import-marad.mjs data/marad_fleet.json
   ```

**No duplicates on re-import.** Vessels are matched by IMO number first
(a unique index enforces this in the database), falling back to
name + operator for ships without an IMO. Re-running the import with a newer
MARAD PDF updates existing rows in place instead of creating duplicates.

**Missing or foreign-flag ships.** The MARAD list only covers the oceangoing
U.S.-flag fleet. If a cadet can't find their ship (foreign-flag vessels, new
ships), they click **"Can't find your ship?"** in the review form (or use
`/ships/suggest`). This creates a `ship_requests` row plus a hidden ship record
(`data_source = cadet_requested_pending`) that is excluded from the public
catalog. Their review is saved immediately and linked to the hidden ship.
Admins see pending requests in **Admin → Ship requests**, can correct the
details, and approve (ship becomes public — foreign flags are labeled
`foreign_flag_admin_added`) or reject the request.

**Ship data sources** (`ships.data_source`): `marad_preloaded`,
`admin_added`, `foreign_flag_admin_added`, `cadet_requested_pending`,
`user_suggested`, `seed`.

---

## Important notes

- **Vessel data is illustrative mock data.** We never scrape third-party sites.
  A licensed provider can be added behind `src/lib/vessel/`.
- **Reviews are anonymous and always moderated** before they appear publicly.
- **Paid/monetization features are placeholders only** and never influence
  review scores or moderation.
- The demo sign-in is for local development only and is **not secure** — replace
  it with Supabase Auth before going live.
