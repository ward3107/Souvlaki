import { test, expect } from '@playwright/test';

test.describe('Greek Souvlaki Website', () => {
  test('homepage loads successfully', async ({ page }) => {
    await page.goto('/');

    // Check if the page title contains the restaurant name
    await expect(page).toHaveTitle(/Greek Souvlaki/);
  });

  test('navigation menu is visible', async ({ page }) => {
    // Force English so the test is deterministic across runners regardless
    // of browser locale.
    await page.addInitScript(() => {
      window.localStorage.setItem('language', 'en');
      window.localStorage.setItem('cookieConsent', 'essential');
    });
    await page.goto('/');

    // On mobile viewports the desktop nav is hidden behind a burger button.
    // Open it first if needed.
    const burger = page.getByRole('button', { name: 'Open menu' });
    if ((page.viewportSize()?.width ?? 1024) < 768) {
      await expect(burger).toBeVisible({ timeout: 15_000 });
      await burger.click();
    }

    // Nav items are <button> (they trigger smooth-scroll, not real navigation).
    // Match by exact name to avoid catching "Open menu", "View Menu" CTA, etc.
    const menuButton = page.getByRole('button', { name: 'Menu', exact: true }).first();
    await expect(menuButton).toBeVisible({ timeout: 15_000 });
  });

  test('theme toggle works', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('language', 'en');
      window.localStorage.setItem('cookieConsent', 'essential');
    });
    await page.goto('/');

    const themeToggle = page.getByRole('button', {
      name: /switch to dark mode|switch to light mode/i,
    });
    await expect(themeToggle).toBeVisible();
    await themeToggle.click();
    await expect(themeToggle).toBeVisible();
  });

  test('mobile customer can build an order and hand it off without losing the cart', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('language', 'en');
      window.localStorage.setItem('cookieConsent', 'essential');
      Object.defineProperty(window, 'open', {
        configurable: true,
        value: (url: string) => {
          (window as typeof window & { openedWhatsAppUrl?: string }).openedWhatsAppUrl = url;
          return null;
        },
      });
    });
    await page.goto('/menu');

    await page.getByRole('button', { name: 'Sides', exact: true }).click();
    const friesCard = page.getByTestId('menu-item-fries');
    await friesCard.getByRole('button', { name: /Plate of fries — Tap for details/ }).click();
    await friesCard.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByTestId('cart-announcement')).toContainText('Added to your order');

    await page.getByText('View order', { exact: true }).click();
    const sendButton = page.getByRole('button', { name: 'Send via WhatsApp' });
    await expect(sendButton).toBeEnabled();
    await sendButton.click();
    await expect(page.getByRole('alert')).toContainText('Enter your name');

    await page.getByRole('textbox', { name: 'Name' }).fill('Sam');
    await page.getByRole('textbox', { name: 'Order note' }).fill('No onions');
    await sendButton.click();

    const openedUrl = await page.evaluate(
      () => (window as typeof window & { openedWhatsAppUrl?: string }).openedWhatsAppUrl
    );
    expect(openedUrl).toContain('https://wa.me/');
    expect(decodeURIComponent(openedUrl ?? '')).toContain('No onions');
    await expect(page.getByText('View order', { exact: true })).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => JSON.parse(localStorage.getItem('souvlaki-cart-v1') ?? '[]').length)
      )
      .toBe(1);
  });

  test('the pita card flips in place and shows every choice without scrolling', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem('cookieConsent', 'essential');
      localStorage.setItem('souvlaki-cart-v1', JSON.stringify([{ itemId: 'fries', qty: 1 }]));
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/he/menu');
    const card = page.getByTestId('menu-item-pita-souvlaki');
    const front = card.locator('.menu-dish-open');
    const back = card.locator('.menu-dish-back');
    await page.setViewportSize({ width: 390, height: 667 });
    await front.click();
    for (const viewport of [
      { width: 320, height: 480 },
      { width: 390, height: 667 },
      { width: 667, height: 320 },
      { width: 1280, height: 720 },
    ]) {
      await page.setViewportSize(viewport);
      await expect(card).toHaveAttribute('data-flipped', 'true');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(back.locator('.menu-dish-variant')).toHaveCount(6);
      // WebKit rounds the intersection of transformed text to fractional device pixels.
      await expect(back.getByText('תוספת שיפוד נוסף')).toBeInViewport({ ratio: 0.999 });
      await expect
        .poll(() =>
          back.evaluate((el) => {
            const controls = el.querySelectorAll<HTMLElement>('button, li');
            return (
              el.scrollHeight <= el.clientHeight + 1 &&
              Array.from(controls).every((control) => {
                const rect = control.getBoundingClientRect();
                return (
                  rect.top >= 0 &&
                  rect.bottom <= window.innerHeight + 1 &&
                  control.contains(
                    document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
                  )
                );
              })
            );
          })
        )
        .toBe(true);
    }
    await back.locator('.menu-dish-return').click();
    await expect(card).toHaveAttribute('data-flipped', 'false');
    await front.press('Enter');
    await back.locator('.menu-dish-variant').last().click();
    await expect(page.getByTestId('cart-announcement')).toContainText('נקניקיות');
  });

  test('localized menu routes keep their language and page identity', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('cookieConsent', 'essential');
    });
    await page.goto('/he/menu');
    await expect(page.locator('html')).toHaveAttribute('lang', 'he');
    await expect(page.getByRole('heading', { name: 'התפריט שלנו' })).toBeVisible();
    await expect(page).toHaveURL(/\/he\/menu$/);

    await page.getByRole('button', { name: 'Select language' }).click();
    await page.getByRole('button', { name: 'AR', exact: true }).click();
    await expect(page).toHaveURL(/\/ar\/menu$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.getByRole('heading', { name: 'قائمتنا' })).toBeVisible();
  });

  // Add more E2E tests as needed
});
