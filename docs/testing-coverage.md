# Testing coverage

## Test levels

- **Unit:** Vitest checks pure business logic, validation schemas, bilingual data integrity, the test database safety guard, and the `/api/cultivars` Route Handler. Route tests mock Supabase and cover missing configuration, sorted successful results, key fallback, and query failure.
- **End to end:** Playwright runs the app in Chromium. It checks login validation, language persistence, calculator results, photo diagnosis UI, mobile width, and cultivar page loading and failure states. Supabase, diagnosis, and weather calls are stubbed so these cases are deterministic and do not write to a real database.
- **Integration:** Supabase RLS, constraints, and storage policies require a local Supabase instance and Docker. These checks are not part of the current automated Vitest or Playwright suites.
- **Manual:** Use the checklist in [`test-plan.md`](test-plan.md) before release for camera behavior, real phones, wording, keyboard access, and accessibility review.

## Run locally

```bash
npm test
npx playwright install chromium
npm run test:e2e
```

`npm run test:e2e` builds with test-only Supabase settings, starts the built app on `127.0.0.1:3173`, and then runs Playwright. The browser suite stubs all external service responses.

## Release checks

1. Run `npm test` and confirm all unit tests pass.
2. Run `npm run test:e2e` and confirm all Chromium flows pass.
3. Run `npm run build` for a production build check.
4. Complete the manual checklist in `test-plan.md` and record any remaining defects.
5. Keep `.env.test` local and verify test database tools only target localhost.
