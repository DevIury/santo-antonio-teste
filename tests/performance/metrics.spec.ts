import { test, expect } from '@playwright/test';

const PAGES = ['/', '/sobre', '/noticias', '/contato'];

const THRESHOLDS = {
  /** Time until first byte (ms) */
  ttfb: 600,
  /** Time until page is interactive (ms) */
  domInteractive: 3000,
  /** Total transferred size (KB) — includes Playwright browser resources */
  transferSizeKB: 2500,
  /** Number of JS files (should be near 0 for static Astro) */
  jsResources: 2,
};

test.describe('Performance Metrics', () => {
  for (const pagePath of PAGES) {
    test(`${pagePath} should meet performance budgets`, async ({ page }) => {
      const client = await page.context().newCDPSession(page);

      await client.send('Performance.enable');
      await page.goto(pagePath, { waitUntil: 'networkidle' });

      const perfMetrics = await client.send('Performance.getMetrics');
      const metrics: Record<string, number> = {};
      for (const m of perfMetrics.metrics) {
        metrics[m.name] = m.value;
      }

      const timing = await page.evaluate(() => {
        const p = performance.timing;
        const nav = performance.getEntriesByType('navigation')[0] as
          | PerformanceNavigationTiming
          | undefined;
        return {
          ttfb: nav ? nav.responseStart - nav.requestStart : p.responseStart - p.requestStart,
          domInteractive: nav
            ? nav.domInteractive
            : p.domInteractive - p.navigationStart,
          domContentLoaded: nav
            ? nav.domContentLoadedEventEnd
            : p.domContentLoadedEventEnd - p.navigationStart,
          loadEvent: nav ? nav.loadEventEnd : p.loadEventEnd - p.navigationStart,
        };
      });

      console.log(`[${pagePath}] TTFB: ${timing.ttfb}ms`);
      console.log(`[${pagePath}] DOM Interactive: ${timing.domInteractive}ms`);

      expect(timing.ttfb).toBeLessThan(THRESHOLDS.ttfb);
      expect(timing.domInteractive).toBeLessThan(THRESHOLDS.domInteractive);

      const resourceCounts = await page.evaluate(() => {
        const resources = performance.getEntriesByType('resource');
        return {
          total: resources.length,
          scripts: resources.filter((r) => r.name.match(/\.(js|mjs)$/)).length,
          stylesheets: resources.filter((r) => r.name.match(/\.css$/)).length,
          images: resources.filter((r) => r.name.match(/\.(png|jpg|webp|svg)$/)).length,
          totalSizeKB: Math.round(
            resources.reduce((sum, r: any) => sum + (r.transferSize || 0), 0) / 1024
          ),
        };
      });

      console.log(`[${pagePath}] Resources:`, resourceCounts);

      expect(resourceCounts.scripts).toBeLessThanOrEqual(THRESHOLDS.jsResources);
      expect(resourceCounts.totalSizeKB).toBeLessThan(THRESHOLDS.transferSizeKB);
    });
  }
});
