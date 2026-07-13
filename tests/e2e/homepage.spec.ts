import { test, expect } from '@playwright/test';

test.describe('Homepage UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('page loads with correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Hospital Santo Antônio/);
  });

  test('header logo links to home', async ({ page }) => {
    const logo = page.locator('header > nav > a').first();
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('href', '/');
  });

  test('navigation has all expected links', async ({ page }) => {
    const navLinks = page.locator('header nav > div.hidden.md\\:flex > a');
    await expect(navLinks).toHaveCount(7);

    const texts = await navLinks.allTextContents();
    expect(texts.map((t) => t.trim())).toEqual([
      'Home',
      'Sobre',
      'Histórico',
      '+ Vantagens',
      'Notícias',
      'Trabalhe Conosco',
      'Contato',
    ]);
  });

  test('hero section is visible with heading', async ({ page }) => {
    const heading = page.locator('section h1').first();
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText('O Hospital do Seu Coração');
  });

  test('hero has a CTA button linking to /contato', async ({ page }) => {
    const cta = page.locator('section a[href="/contato"]').first();
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute('href', '/contato');
  });

  test('services cards section has 3 cards', async ({ page }) => {
    const cards = page.locator('article');
    await expect(cards).toHaveCount(3);
  });

  test('footer contains address and phone', async ({ page }) => {
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
    await expect(footer).toContainText('Curvelo - MG');
    await expect(footer).toContainText('3729-1350');
  });

  test('navigation links are clickable and lead to valid pages', async ({ page }) => {
    const links = [
      { name: 'Sobre', href: '/sobre' },
      { name: 'Notícias', href: '/noticias' },
      { name: 'Contato', href: '/contato' },
    ];

    for (const link of links) {
      await page.locator('header nav > div.hidden.md\\:flex > a', { hasText: link.name }).click();
      await expect(page).toHaveURL(link.href);
      await page.goBack();
    }
  });
});
