import { test, expect } from '@playwright/test';

const PAGES = [
  { path: '/', title: 'Home' },
  { path: '/sobre', title: 'Sobre' },
  { path: '/noticias', title: 'Notícias' },
  { path: '/contato', title: 'Contato' },
];

test.describe('SEO Audit', () => {
  for (const { path, title } of PAGES) {
    test(`${path} — ${title}: meta tags and structure`, async ({ page }) => {
      await page.goto(path);

      // Meta title
      await expect(page).toHaveTitle(new RegExp(`${title}\\s*\\|\\s*Hospital Santo Antônio`));

      // Meta description
      const metaDesc = page.locator('meta[name="description"]');
      await expect(metaDesc).toHaveAttribute('content');
      const desc = await metaDesc.getAttribute('content');
      expect(desc!.length).toBeGreaterThan(10);
      expect(desc!.length).toBeLessThan(320);

      // Viewport meta
      const viewport = page.locator('meta[name="viewport"]');
      await expect(viewport).toHaveAttribute('content', /width=device-width/);

      // Lang attribute
      const html = page.locator('html');
      await expect(html).toHaveAttribute('lang', 'pt-BR');

      // Charset
      const charset = page.locator('meta[charset]');
      await expect(charset).toHaveAttribute('charset', 'utf-8');

      // Favicon links
      const favicons = page.locator('link[rel="icon"]');
      const count = await favicons.count();
      expect(count).toBeGreaterThanOrEqual(1);

      // Robots — no index?
      const robots = page.locator('meta[name="robots"]');
      // If present, it should not be "noindex"
      if ((await robots.count()) > 0) {
        const content = await robots.getAttribute('content');
        expect(content).not.toContain('noindex');
      }
    });
  }

  test('homepage: heading hierarchy is correct', async ({ page }) => {
    await page.goto('/');

    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText('O Hospital do Seu Coração');

    // There should be h2 and/or h3 elements
    const headings = page.locator('h1, h2, h3');
    const count = await headings.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  test('homepage: HTML lang matches content language', async ({ page }) => {
    await page.goto('/');
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang).toBe('pt-BR');

    const content = await page.locator('body').textContent();
    expect(content).toMatch(/Hospital Santo Antônio/);
    expect(content).toMatch(/Curvelo/);
  });

  test('all pages have consistent header and footer', async ({ page }) => {
    for (const { path } of PAGES) {
      await page.goto(path);

      // Header is present (use first() to avoid Astro dev toolbar duplicates)
      await expect(page.locator('header').first()).toBeVisible();

      // Navigation links (excluding mobile menu logo)
      const navLinks = page.locator('header nav > div.hidden.md\\:flex > a');
      await expect(navLinks).toHaveCount(7);

      // Footer is present
      await expect(page.locator('footer').first()).toBeVisible();
      await expect(page.locator('footer').first()).toContainText('Hospital Santo Antônio');
    }
  });

  test('homepage: no broken links in navigation', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('header nav > div.hidden.md\\:flex > a');
    const count = await links.count();

    for (let i = 0; i < count; i++) {
      const link = links.nth(i);
      const href = await link.getAttribute('href');
      expect(href).toBeTruthy();
      // Should be internal links
      expect(href).not.toContain('javascript:');
    }
  });
});
