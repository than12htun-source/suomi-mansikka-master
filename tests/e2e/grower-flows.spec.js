import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Keep the suite deterministic and independent of Open-Meteo and Supabase.
  await page.route('https://api.open-meteo.com/**', (route) => route.abort());
  await page.route('https://geocoding-api.open-meteo.com/**', (route) => route.abort());
  await page.route('http://127.0.0.1:54321/auth/v1/otp**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
  );
});

test('navigates to the irrigation calculator and calculates weekly water', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Suomi Mansikka Master' })).toBeVisible();
  await page.getByRole('button', { name: /^EN/ }).click();

  await page.locator('a[href="/soil-water"]').first().click();
  await expect(page).toHaveURL(/\/soil-water$/);
  await expect(page.getByRole('heading', { name: 'Soil and Water Management' })).toBeVisible();

  await page.getByLabel('Calculation method:').selectOption('plants');
  await page.getByLabel('Number of plants:').fill('1000');
  await expect(page.getByText('3,000 liters / week')).toBeVisible();

  await page.getByLabel('Growth stage:').selectOption('establishment');
  await expect(page.getByText('750 liters / week')).toBeVisible();
});

test('switches to English and remembers the language after reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^EN/ }).click();

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByText(/A practical guide to Finnish strawberry growing/)).toBeVisible();
  await page.reload();

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: /^EN/ })).toHaveAttribute('aria-pressed', 'true');
});

test('validates email and reports that a mocked sign-in link was sent', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^EN/ }).click();

  await page.getByLabel('Email address').fill('not-an-email');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.locator('#login-error')).toContainText('Please enter a valid email address.');

  await page.getByLabel('Email address').fill('grower@example.com');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('status')).toContainText('Check your email for a sign-in link.');
});

test('uploads a photo and displays the mocked preliminary diagnosis', async ({ page }) => {
  await page.route('**/api/diagnose', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        diagnosis: { pathogenId: 'botrytis', reasoning: 'Grey spores are visible on the berry.' },
      }),
    })
  );

  await page.goto('/protection');
  await page.getByRole('button', { name: /^EN/ }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: 'strawberry.png',
    mimeType: 'image/png',
    buffer: Buffer.from('fake image data'),
  });

  await expect(page.getByText('Grey Mould (Botrytis cinerea)')).toBeVisible();
  await expect(page.getByText('Preliminary AI identification')).toBeVisible();
  await expect(page.getByText('Grey spores are visible on the berry.')).toBeVisible();
});

test('keeps the home page within a phone viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  const documentWidth = await page.locator('body').evaluate((body) => body.scrollWidth);
  const viewportWidth = await page.evaluate(() => window.innerWidth);
  expect(documentWidth).toBeLessThanOrEqual(viewportWidth);
});

test('loads cultivar cards from the cultivars API', async ({ page }) => {
  await page.route('**/api/cultivars', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        { id: 'honeoye', name: 'Honeoye' },
        { id: 'polka', name: 'Polka' },
      ]),
    })
  );

  await page.goto('/cultivars');
  await page.getByRole('button', { name: /^EN/ }).click();

  await expect(page.getByRole('heading', { name: 'Recommended Strawberry Varieties' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Honeoye' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Polka' })).toBeVisible();
  await expect(page.getByText('Loading varieties…')).toHaveCount(0);
});

test('opens a cultivar detail page and returns to the variety list', async ({ page }) => {
  await page.route('**/api/cultivars', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([{ id: 'honeoye', name: 'Honeoye' }]),
    })
  );
  await page.route('**/api/cultivars/honeoye', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'honeoye',
        name: 'Honeoye',
        origin: 'United States',
        season: { en: 'Early season', fi: 'Aikainen satokausi' },
        description: { en: 'An early-season strawberry variety.', fi: 'Varhainen mansikkalajike.' },
      }),
    })
  );

  await page.goto('/cultivars');
  await page.getByRole('button', { name: /^EN/ }).click();
  await page.getByRole('link', { name: 'Honeoye' }).click();

  await expect(page).toHaveURL(/\/cultivars\/honeoye$/);
  await expect(page.getByText('United States')).toBeVisible();
  await expect(page.getByText('Early season')).toBeVisible();
  await expect(page.getByText('An early-season strawberry variety.')).toBeVisible();

  await page.getByRole('link', { name: 'Back to varieties' }).click();
  await expect(page).toHaveURL(/\/cultivars$/);
  await expect(page.getByRole('link', { name: 'Honeoye' })).toBeVisible();
});

test('shows an error when the cultivars API is unavailable', async ({ page }) => {
  await page.route('**/api/cultivars', (route) =>
    route.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ error: 'unavailable' }) })
  );

  await page.goto('/cultivars');
  await page.getByRole('button', { name: /^EN/ }).click();

  await expect(page.locator('p[role="alert"]')).toContainText('Could not load varieties.');
});
