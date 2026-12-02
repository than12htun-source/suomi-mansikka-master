# ADR-0001: Test tools — Vitest and Playwright

- **Status:** Accepted
- **Date:** 2026-11-22
- **Deciders:** Than Myint Htun (author); partner review requested
- **Related:** [Test plan](../test-plan.md), issues TECH-01, TECH-05

## Context
Suomi Mansikka Master is a small Next.js (App Router, JavaScript) app with:
- pure logic and validation rules that should be unit-tested (`lib/water.js`, `lib/schemas.js`, …),
- content data that must stay complete in two languages,
- user flows (login, navigation, language switch, pest picker, calculator) that need a real browser,
- a future database layer (Supabase) that needs a safe, separate test environment.

We need one unit-test tool and one browser (E2E) tool. Constraints: free, quick to set up on a student laptop,
works on Windows/macOS/Linux, and runs in GitHub Actions later (issue TECH-01).

## Options considered

### Unit / integration runner: Vitest vs Jest
| | Vitest | Jest |
|---|---|---|
| Set-up in this project | One small config file; ES modules and the `@/` alias work directly | Needs a transform set-up for Next.js (`next/jest`) and extra configuration for ES modules |
| Speed / feedback | Fast start and watch mode (built on Vite) | Mature and reliable, usually slower to start |
| API | Jest-compatible (`describe`, `it`, `expect`, `it.each`) | The reference API |
| Ecosystem | Smaller but growing | Largest; most tutorials and answers |
| Fit for the task | Required features (`it.each`, mocking, env config) are built in | Same |

### Browser E2E: Playwright vs Cypress
| | Playwright | Cypress |
|---|---|---|
| Browsers | Chromium, Firefox and WebKit (Safari engine) with one API | Runs inside the browser; fewer engines supported |
| Mobile checks | Built-in device/viewport emulation (we must verify a 375 px layout) | Viewport resizing available |
| Waiting for the page | Automatic waiting for elements to be actionable, which reduces flaky tests | Automatic retries as well |
| Debugging | Trace viewer, screenshots, video | Excellent interactive runner |
| Cost | Free and open source; test runner included | Free runner; some features (dashboard) are paid |
| Already used here | An ad-hoc Playwright script was used to smoke-test the app during development | Not used |

## Decision
- **Unit and integration tests: Vitest.** It needs the least configuration for an ES-module Next.js project, gives fast feedback
  and its API is the same as Jest’s, so skills transfer.
- **E2E tests: Playwright** (`@playwright/test`), to be added as `tests/e2e/`.
- **Test database:** Supabase local (see the test plan). This is not a test framework, but it fixes the environment the tools run against.
- Command: `npm test` (alias `pnpm test` if pnpm is used) runs `vitest run`.

## Consequences
**Positive**
- Tests run in about 2 seconds, with no database and no network.
- The same Playwright tool can test Chromium, Firefox and WebKit and emulate phones.
- Easy to run in GitHub Actions later.

**Negative / trade-offs**
- Vitest has fewer online examples than Jest; we rely on the official documentation.
- Playwright downloads browser binaries (several hundred MB) — needed once per machine (`npx playwright install`).
- Two tools to learn instead of one all-in-one tool.
- Zod and Vitest are major-version sensitive; versions are pinned by the lock file and upgraded in separate pull requests.

**Follow-ups**
- Add the Playwright suite and a GitHub Actions workflow (TECH-01).
- Add automated integration tests for the `findings` table when US-18 is built.
- Revisit this ADR if the project moves to TypeScript or a different framework.
