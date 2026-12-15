# Ã°Å¸Ââ€œ Suomi Mansikka Master

Finnish strawberry-growing guide (Next.js App Router, Tailwind CSS v4, bilingual FI/EN).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm test         # unit tests (Vitest) Ã¢â‚¬â€ no database needed
```

## Pages

| URL | What | Page file | Content component |
|---|---|---|---|
| `/` | Main page: welcome, log in with email, weather card, section cards | `app/page.js` | `components/home/HomeContent.jsx` |
| `/calendar` | Cropping Calendar | `app/calendar/page.js` | `components/sections/CalendarContent.jsx` |
| `/cultivars` | Varieties and Zones | `app/cultivars/page.js` | `components/sections/CultivarsContent.jsx` |
| `/soil-water` | Soil and Water Management | `app/soil-water/page.js` | `components/sections/SoilWaterContent.jsx` |
| `/tunnel-system` | Tunnel System: Ordinary Tunnel and Low Tunnel System guides | `app/tunnel-system/page.js` | `components/sections/TunnelSystemContent.jsx` |
| `/tunnel-system/ordinary` | Ordinary walk-in high tunnel guide | `app/tunnel-system/ordinary/page.js` | `components/sections/OrdinaryTunnelContent.jsx` |
| `/low-tunnel` | Low Tunnel System guide | `app/low-tunnel/page.js` | `components/sections/LowTunnelContent.jsx` |
| `/protection` | Pest and Disease Management | `app/protection/page.js` | `components/sections/ProtectionContent.jsx` |
| `/links` | Useful Links | `app/links/page.js` | `components/sections/LinksContent.jsx` |

## Project structure

```
app/                     routes (one folder per page) + layout.js (header, nav, footer)
components/
  Header.jsx             logo, author, user email + log out, FI/EN switch
  SectionNav.jsx         navigation bar (hidden on the home page)
  PageShell.jsx          title/description frame used by every section page
  RequireAuth.jsx        optional login gate (see lib/config.js)
  Providers.jsx          wraps LanguageProvider + AuthProvider
  providers/             LanguageProvider (useLang), AuthProvider (useAuth)
  home/                  LoginCard, SectionCard, HomeContent
  sections/              one *Content.jsx per section (+ protection/ sub-components)
lib/
  config.js              app name, author, REQUIRE_LOGIN, languages
  sections.js            the list of sections (cards, nav and titles come from here)
  data/                  content: cultivars, pathogens, calendar, zones, links
public/pathogens/        pest and disease pictures
scripts/create-issues.sh creates labels, milestones and the issue backlog on GitHub
scripts/testdb/          guard (local-only) + seed logic for the test database
scripts/seed-test-db.mjs npm run db:test:seed
supabase/                Supabase local config + migrations (findings table, RLS)
tests/unit/              Vitest unit tests
docs/                    test plan and architecture decision records (ADR)
```

## How to change things

**Add a new section** (e.g. "Harvest log")
1. Add an entry to `lib/sections.js` (id, href, icon, titles, description).
2. Create `app/harvest/page.js` (copy `app/calendar/page.js`, change the ids and names).
3. Create `components/sections/HarvestContent.jsx`.

The home card and the navigation link appear automatically.

**Add a variety / pest / calendar entry / link** Ã¢â‚¬â€ add one object to the matching file in `lib/data/`.
For a new pest or disease also put a picture in `public/pathogens/` and point `img` to it
(drawn illustrations are `.svg`; real photos can be `.jpg`).

**Change texts** Ã¢â‚¬â€ each component has a `T = { Ã¢â‚¬Â¦ }` dictionary at the top with `{ fi, en }` pairs.
Navigation and card texts are in `lib/sections.js`. Use `const { tr } = useLang()` and `tr(T.something)`.

**Add a language** Ã¢â‚¬â€ add it to `LANGUAGES` in `lib/config.js`, then add the new key
(e.g. `sv`) to the `{ fi, en }` objects. Missing keys fall back to English.

**Require login for all sections** Ã¢â‚¬â€ set `REQUIRE_LOGIN = true` in `lib/config.js`.

## Sign-in

The home page supports Supabase email-link sign-in. Supabase sends a one-time sign-in link to the
email address entered by the user.

## Weather card (main page)

- Data: free [Open-Meteo](https://open-meteo.com/) API, no API key, called from the visitor's browser (`lib/weather/openMeteo.js`).
  Free for **non-commercial** use only; credit "Open-Meteo.com" (CC BY 4.0) is shown in the card.
- Location: only when the visitor presses "Use my location" (rounded to ~1 km, never stored). Fallback: a list of Finnish cities.
- Cautions: simple rules in `lib/weather/advice.js`. The numbers are **starting values, not verified** (see issue SPIKE-07).
  The card always says to contact the regional agricultural officers for details.

## AI photo assessment

- Add `GEMINI_API_KEY=your-key` or `OPENAI_API_KEY=your-key` to `.env.local` (create the file in the project root), then restart `npm run dev`.
- Gemini uses `gemini-3.5-flash-lite`; OpenAI uses the Responses API with `gpt-4.1-mini` by default. Set `DIAGNOSIS_PROVIDER=gemini` or `DIAGNOSIS_PROVIDER=openai` to choose. If unset, Gemini is preferred when both keys are present; OpenAI is used when only its key is present. Set `OPENAI_DIAGNOSIS_MODEL` to override the OpenAI model.
- Create keys in [Google AI Studio](https://aistudio.google.com/app/apikey) or the [OpenAI API platform](https://platform.openai.com/api-keys). The key is read only by `app/api/diagnose/route.js`; do not prefix it with `NEXT_PUBLIC_` or commit it.
- The selected provider returns a preliminary match from the local pest/disease catalog. Catalog thumbnails still show their own reference entry without an API call.
- Both providers receive uploaded or captured photos, and provider pricing, limits, model access, and data terms can change. Review current [Gemini API pricing and terms](https://ai.google.dev/gemini-api/docs/pricing) and [OpenAI API pricing and terms](https://openai.com/api/pricing/).
- Before exposing this endpoint to a public production site, add durable rate limiting and real server-side authentication. The current demo email login does not protect the API route.

## Testing

- `npm test` runs the unit tests in `tests/unit/` (water calculation, number formatting, translation helper,
  content-data integrity, Zod schemas, test-database guard and seed logic). `npm run test:watch` re-runs on every change.
- `npm run test:e2e` builds the app with test-only Supabase settings, then runs the Playwright browser suite in Chromium. Install the browser once with `npx playwright install chromium`. The config starts a local Next.js server on port 3173 and stubs sign-in, photo diagnosis, and external weather calls.
- The full test strategy is in [`docs/test-plan.md`](docs/test-plan.md); tool choices are in
  [`docs/adr/0001-test-tools.md`](docs/adr/0001-test-tools.md).
- **Test database (Supabase local, needs Docker):** copy `.env.test.example` to `.env.test`, run `npx supabase start`,
  paste the values from `npx supabase status`, then `npm run db:test:seed`. The seed script resets the database to known
  data (one test user + three findings) and **refuses to run against anything except localhost**.
- Never commit `.env.test`. Tests never use the production database.
- Using pnpm instead of npm? `pnpm import` converts `package-lock.json`, and `pnpm test` runs the same script.

## Known limits

- Photo identification in `/protection` uses Gemini for uploaded/captured photos and remains a preliminary, fallible estimate.
  Clicking a pest/disease thumbnail shows that exact local reference entry without calling Gemini.
- Weather cautions are general rules, not official warnings. The live Open-Meteo call was not checked from the build sandbox (tests mock it).
- Water-need numbers in `lib/water.js` are estimates, not verified values.
- Variety data in `lib/data/cultivars.js` has not been checked against official sources yet.
