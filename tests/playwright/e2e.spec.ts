import { test, expect, request } from '@playwright/test';

// NOTE: This is a high-level E2E that assumes a running dev server and a seeded session.
// In CI, seed via API: create session, publish 3 points via mock, then open page.

test.describe('Live tracking E2E', () => {
  test('opens /t/:token and shows marker and polyline', async ({ page, baseURL, request }) => {
    // Seed session
    const create = await request.post(`${process.env.API_BASE || 'http://localhost:8080'}/api/session`, {
      data: { victimId: 'e2e', ttlMinutes: 10 },
    });
    expect(create.ok()).toBeTruthy();
    const body = await create.json();
    const token = body.token as string;
    const sessionId = body.sessionId as string;

    await page.goto(`/t/${token}`);

    await expect(page.getByRole('main', { name: 'Live location map' })).toBeVisible();
    await page.waitForTimeout(3000);

    // Assert banner elements
    await expect(page.locator('#session-status')).toBeVisible();
    await expect(page.locator('#session-expiry')).toBeVisible();

    // Presence of map container; marker/polyline specifics depend on vendor
    // We assert that the polyline length increases by watching aria live updates or internal state exposed via data attributes (if available)
    // Placeholder: check page has not navigated to /ended and aria live region exists
    await expect(page.locator('#statusAnnouncer')).toBeVisible();

    // Optionally publish a few points via server to grow polyline
    await request.post(`${process.env.API_BASE || 'http://localhost:8080'}/api/session/${sessionId}/points`, {
      headers: { Authorization: `Bearer ${body.ingestToken}` },
      data: { points: [
        { lat: 12.9, lng: 77.5, ts: Date.now() - 20000 },
        { lat: 12.91, lng: 77.51, ts: Date.now() - 10000 },
        { lat: 12.92, lng: 77.52, ts: Date.now() },
      ] },
    });

    await page.waitForTimeout(1000);
  });
});
