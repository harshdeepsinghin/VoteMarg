import { test, expect } from '@playwright/test';

test.describe('Onboarding Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/onboarding');
  });

  test('shows step 1 (location) on load', async ({ page }) => {
    await expect(page.getByText('Where are you voting?')).toBeVisible();
    await expect(page.locator('#state-search')).toBeVisible();
  });

  test('cannot continue without selecting a state', async ({ page }) => {
    const nextBtn = page.locator('#btn-next');
    await expect(nextBtn).toBeDisabled();
  });

  test('selects California and advances to step 2', async ({ page }) => {
    await page.locator('#state-search').fill('California');
    await page.locator('#state-CA').click();
    await page.locator('#btn-next').click();
    await expect(page.getByText('Are you registered to vote?')).toBeVisible();
  });

  test('completes full onboarding flow as first-time voter', async ({ page }) => {
    // Step 1: Location
    await page.locator('#state-search').fill('California');
    await page.locator('#state-CA').click();
    await page.locator('#btn-next').click();

    // Step 2: Registration
    await expect(page.getByText('Are you registered to vote?')).toBeVisible();
    await page.locator('#reg-false').click();
    await page.locator('#btn-next').click();

    // Step 3: Experience
    await expect(page.getByText('Have you voted before?')).toBeVisible();
    await page.locator('#exp-true').click();
    await page.locator('#btn-next').click();

    // Step 4: Mode
    await expect(page.getByText('How do you want to learn?')).toBeVisible();
    await page.locator('#mode-simple').click();
    await page.locator('#btn-next').click();

    // Step 5: Accessibility
    await expect(page.getByText('Any accessibility preferences?')).toBeVisible();
    await page.locator('#a11y-standard').click();
    await page.locator('#btn-next').click();

    // Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('back button works', async ({ page }) => {
    await page.locator('#state-search').fill('Texas');
    await page.locator('#state-TX').click();
    await page.locator('#btn-next').click();
    await expect(page.getByText('Are you registered to vote?')).toBeVisible();
    await page.locator('#btn-back').click();
    await expect(page.getByText('Where are you voting?')).toBeVisible();
  });

  test('has accessible elements', async ({ page }) => {
    // Check that key interactive elements have aria labels
    await expect(page.locator('#state-search')).toHaveAttribute('aria-label');
    await expect(page.locator('#btn-next')).toHaveAttribute('aria-label');
    await expect(page.locator('#btn-back')).toHaveAttribute('aria-label');
  });
});

test.describe('Homepage', () => {
  test('loads with hero content', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('VoteMarg')).toBeVisible();
    await expect(page.locator('#hero-cta-start')).toBeVisible();
  });

  test('navigate to learn page', async ({ page }) => {
    await page.goto('/');
    await page.locator('#nav-learn-home').click();
    await expect(page).toHaveURL(/\/learn/);
  });
});

test.describe('Accessibility', () => {
  test('keyboard navigation works on onboarding', async ({ page }) => {
    await page.goto('/onboarding');
    // Tab to state search
    await page.keyboard.press('Tab');
    await expect(page.locator('#state-search')).toBeFocused();
  });

  test('mobile menu opens and closes', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/dashboard');
    const menuBtn = page.locator('#btn-mobile-menu');
    await menuBtn.click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-menu')).not.toBeVisible();
  });
});
