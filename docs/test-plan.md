# Test Plan Ã¢â‚¬â€ Suomi Mansikka Master

| | |
|---|---|
| **Version** | 1.0 (draft for review) |
| **Date** | 2026-11-22 |
| **Author** | Than Myint Htun |
| **Reviewer (partner)** | `[partner name]` Ã¢â‚¬â€ see the review log at the end |
| **Related** | [ADR-0001 test tools](adr/0001-test-tools.md) Ã‚Â· GitHub issues TECH-01, TECH-05, US-18, SPIKE-04 |

> Note on the template: this plan follows the sections requested in task T4.1 (scope, not tested, levels, tools,
> environments, entry/exit criteria, risks, roles). If the course template uses different headings, move the content
> under the matching heading.

## 1. Purpose
Describe how the Suomi Mansikka Master app (Next.js, FI/EN strawberry-growing guide) is tested, with which tools, and
where tests may run Ã¢â‚¬â€ so that tests are repeatable and can never damage real data.

## 2. Scope (what is tested)
| Area | Examples |
|---|---|
| Business logic | Water-need calculation (`lib/water.js`), number formatting (`lib/format.js`), translation fallback (`lib/i18n.js`) |
| Input validation | Zod schemas in `lib/schemas.js`: login email, water calculator inputs, saved finding record |
| Content/data integrity | 20 varieties, 7 pests/diseases (with existing pictures), 4 calendar periods, 8 official growing zones, links, 5 sections Ã¢â‚¬â€ all with FI **and** EN text |
| Weather | URL building, response normalisation, caution rules and thresholds, summary text, FI/EN texts (`lib/weather/*`) Ã¢â‚¬â€ API is always mocked, tests never call the real service |
| Test-database safety | The guard that refuses non-local databases; the seed/reset script (with a fake client) |
| User flows (E2E) | Email login/logout, navigation between the 5 sections, FI/EN switch and persistence, pest/disease picker, water calculator, no horizontal scroll on a phone |
| Database rules (integration) | `findings` table: Row Level Security, CHECK constraints, private photo bucket policy |

## 3. Out of scope (what is NOT tested)
- **Real photo diagnosis.** The upload/camera result is a random demo (SPIKE-02), so its Ã¢â‚¬Å“accuracyÃ¢â‚¬Â cannot be tested.
  Only the flow is tested (a picture can be chosen and a result card appears).
- **Agronomic correctness** of water values, variety data and product advice Ã¢â‚¬â€ these are reviewed by an expert
  (SPIKE-01, SPIKE-04, SPIKE-05), not by automated tests. Tests only check that the data is complete and well-formed.
- **Quality of the Finnish/English wording** (manual language review only).
- **Supabase / Vercel internals** (we test our own rules, not the platforms).
- **Performance/load, penetration/security testing, and automated accessibility audits** (planned later; a manual check is included).
- **The demo email loginÃ¢â‚¬â„¢s security** Ã¢â‚¬â€ it is a browser-only demo, not real authentication.
- Browsers other than the ones listed in section 7.

## 4. Test levels
| Level | What it checks | Tool | Where | Status |
|---|---|---|---|---|
| **Unit** | Pure functions, Zod schemas, data integrity, guard and seed logic | Vitest | `tests/unit/*.test.js` | Ã¢Å“â€¦ implemented Ã¢â‚¬â€ 125 tests, run with `npm test` |
| **Integration / API** | The database layer: RLS, CHECK constraints, storage policy; seed script against a real local DB | SQL + supabase-js on **Supabase local** | `supabase/migrations/`, `scripts/seed-test-db.mjs` | Ã¢â€”Â migration checked by hand on a throw-away Postgres (RLS and CHECK rules behave as designed). Automated integration tests: planned with US-18 (needs Docker) |
| **E2E** | Browser navigation, language persistence, calculator, sign-in validation, diagnosis upload, and phone-width overflow | Playwright | `tests/e2e/grower-flows.spec.js` | Implemented for Chromium; external services are stubbed for deterministic local runs |
| **Manual** | Things hard to automate: camera, real phones, wording, accessibility | Checklist (Appendix A), browser DevTools / Lighthouse | Ã¢â‚¬â€ | Ã°Å¸â€Å“ run before each release |

The app has Route Handlers for cultivar reads and photo diagnosis. The photo diagnosis E2E test stubs its response; it does not test the external AI provider.

## 5. Tools
| Purpose | Tool |
|---|---|
| Unit tests | Vitest (`npm test` / `npm run test:watch`) |
| Validation rules under test | Zod |
| Test database | Supabase local (`npx supabase start`, needs Docker) |
| E2E | Playwright (`npm run test:e2e`; install Chromium with `npx playwright install chromium`) |
| Continuous integration (planned, issue TECH-01) | GitHub Actions: install Ã¢â€ â€™ test Ã¢â€ â€™ build |
| Defects and tasks | GitHub Issues |

Choice of Vitest and Playwright: see [ADR-0001](adr/0001-test-tools.md).

## 6. Test data
`scripts/testdb/seed.mjs` resets the test database to a known state: one test user (`test.grower@example.com`, already
confirmed) and three findings with fixed ids and dates. Unit tests use inline data and need no database.

## 7. Environments
| Environment | Purpose | Database | Used by tests? |
|---|---|---|---|
| **Local development** | Writing code (`npm run dev`) | none / local | Ã¢â‚¬â€ |
| **Test** | Integration and E2E runs | Supabase **local** (Docker, `127.0.0.1:54321`), settings in `.env.test` (see `.env.test.example`) | Ã¢Å“â€¦ only this one |
| **CI** (planned) | Automatic checks on every push | none for unit tests; local Supabase for integration | Ã¢Å“â€¦ |
| **Production** | Real users (Vercel + Supabase cloud, planned) | cloud database | Ã¢ÂÅ’ **never** |

Rules that keep production safe:
1. `.env.test` is never committed (`.gitignore`); only `.env.test.example` with placeholder values is.
2. The seed script calls `assertSafeTestTarget()` first and refuses anything that is not `localhost`, `127.0.0.1` or `::1`, or
   when `NODE_ENV=production`. This is covered by unit tests, including a Supabase cloud URL.
3. Unit tests never import a database client and run with empty `SUPABASE_*` variables (`vitest.config.mjs`).
4. The service-role key is used only by the seed script, never in browser code.

Browsers for E2E/manual testing: Chromium (desktop + Android emulation), Firefox, WebKit/Safari (via Playwright), and one real phone if available.

## 8. Entry and exit criteria
**Entry (testing can start when):**
- `npm install` succeeds and `npm run build` passes.
- For integration/E2E: Docker is running, `npx supabase start` is up and `npm run db:test:seed` completed.
- The feature or issue under test has acceptance criteria (the GitHub issue).

**Exit (a version can be released/submitted when):**
- `npm test` passes with **0 failures** (at least 10 tests; currently 125).
- `npm run build` passes.
- All E2E tests pass, and the manual checklist (Appendix A) was run with no open defect labelled `must`.
- No test connected to a production database (guard tests pass; `.env.test` points to local).
- Known limits are documented in the README (demo photo diagnosis, unverified data).

## 9. Risks and mitigations
| # | Risk | Impact | Mitigation |
|---|---|---|---|
| R1 | A test or seed script runs against the production database | Real data deleted | Local-only guard + unit tests, separate `.env.test`, `.gitignore`, service key never in client code |
| R2 | Docker is not available (older laptop, Windows set-up) | Integration tests cannot run | Unit tests need no Docker; document the set-up; Neon branch is a fallback option |
| R3 | E2E tests are flaky because the page is not hydrated yet | False failures | Use Playwright auto-waiting; wait for the page to be interactive before clicking (a race like this already happened in the ad-hoc smoke script) |
| R4 | Agronomic data/numbers are wrong but all tests pass | Wrong advice to growers | Expert review (SPIKE-01/04/05); tests only check form, and the README states the limit |
| R5 | Photo diagnosis is random, so a user trusts a wrong result | Wrong spraying advice | Disclaimer in the UI; accuracy is out of scope until SPIKE-02 |
| R6 | Locale differences (ICU) change number formatting in tests | Test fails on another machine | Tests normalise the Finnish non-breaking space; Node 20+ includes full locale data |
| R7 | Zod or Vitest major versions change behaviour | Tests break after upgrade | Versions pinned by `package-lock.json`; upgrade in a separate pull request |
| R8 | `localStorage` blocked (private mode) | Login/language not remembered | Code uses try/catch; covered by a manual test (MT-09) |
| R9 | Only one person writes the tests | Blind spots | Partner reviews this plan and the pull requests |

## 10. Roles and responsibilities
| Role | Person | Responsibility |
|---|---|---|
| Developer / tester (author) | Than Myint Htun | Writes the plan, tests and seed script; runs tests; fixes failures |
| Reviewer | `[partner name]` | Reviews this plan and the test pull requests; may run the manual checklist independently |
| Assessor / product owner | `[teacher name]` | Accepts the plan and the results |

Defects are reported as GitHub issues (label `bug`, with steps, expected and actual result).

## 11. How to run
```bash
npm install
npm test                 # unit tests, no database needed
npm run test:watch       # re-run on file change
npx playwright install chromium
npm run test:e2e         # builds app, starts local Next.js, and runs Chromium user-flow tests

# integration / E2E (needs Docker)
cp .env.test.example .env.test      # fill in values from `npx supabase status`
npx supabase start
npm run db:test:seed
```

## Appendix A Ã¢â‚¬â€ Manual test checklist
| ID | Steps | Expected |
|---|---|---|
| MT-01 | Open `/`, enter an invalid email, press Log in | Error message; not logged in |
| MT-02 | Enter a valid email, log in, reload, log out | Email shown in header and after reload; log out shows the form again |
| MT-03 | Open each of the 5 sections from the home cards | Correct page, title and active item in the navigation bar |
| MT-04 | Switch FI Ã¢â€ â€™ EN Ã¢â€ â€™ reload | All texts change; choice is remembered; `<html lang>` follows |
| MT-05 | Pests page: click each thumbnail | Result card shows exactly that pest/disease, with picture, symptoms and control advice |
| MT-06 | Pests page: upload a photo | Result appears; disclaimer says it is a demo |
| MT-07 | Pests page: Ã¢â‚¬Å“Use CameraÃ¢â‚¬Â on a phone, allow, capture | Photo taken; camera light turns off after capture/cancel |
| MT-08 | Water calculator: 1000 plants, flowering, 22 Ã‚Â°C | 500 liters/day; 30 Ã‚Â°C gives 650 |
| MT-09 | Block site storage (private window) and use the app | App still works; login/language are simply not remembered |
| MT-10 | Open every page at 375 px width (phone) | No horizontal scrolling; buttons are tappable |
| MT-11 | Navigate with keyboard only (Tab / Enter) | Every control can be reached and used; focus is visible |
| MT-12 | Read the Finnish texts of one section | No typos or mixed languages (native/Finnish speaker review) |
| MT-13 | Open `/`, press Use my location (allow), then block it and retry | Weather for your place; when blocked, a message and the city list still work |
| MT-14 | Disconnect network, reload `/`, press Try again after reconnecting | Error message with retry; weather appears after retry |
| MT-15 | Check the weather card text | Summary, then cautions directly under it, then the note to contact regional agricultural officers; Open-Meteo credit visible |

## Review log
| Reviewer | Date | Comments | Decision |
|---|---|---|---|
| `[partner name]` | | | Ã¢ËœÂ approved Ã¢ËœÂ changes requested |
