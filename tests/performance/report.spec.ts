import { test } from '@playwright/test';
import { writeFileSync } from 'fs';
import { resolve } from 'path';

const PAGES = [
  { path: '/', name: 'Home' },
  { path: '/sobre', name: 'Sobre' },
  { path: '/historico', name: 'Histórico' },
  { path: '/noticias', name: 'Notícias' },
  { path: '/contato', name: 'Contato' },
  { path: '/santo-antonio-vantagens', name: '+ Vantagens' },
  { path: '/ouvidoria', name: 'Ouvidoria' },
  { path: '/trabalhe-conosco', name: 'Trabalhe Conosco' },
  { path: '/pre-cadastro-individual', name: 'Pré-Cadastro Individual' },
  { path: '/pre-cadastro-familiar', name: 'Pré-Cadastro Familiar' },
  { path: '/resultados-exames', name: 'Resultados de Exames' },
];

const results: any[] = [];

test.describe('Performance Report', () => {
  for (const { path, name } of PAGES) {
    test(`collect metrics: ${name} (${path})`, async ({ page }) => {
      const client = await page.context().newCDPSession(page);
      await client.send('Performance.enable');

      const start = Date.now();
      await page.goto(path, { waitUntil: 'load' });
      const loadTime = Date.now() - start;

      await page.waitForLoadState('networkidle');

      const navTiming = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        return {
          ttfb: Math.round(nav.responseStart - nav.requestStart),
          domInteractive: Math.round(nav.domInteractive),
          domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
          loadEvent: Math.round(nav.loadEventEnd),
          transferSize: Math.round(nav.transferSize / 1024),
        };
      });

      const resources = await page.evaluate(() => {
        const entries = performance.getEntriesByType('resource');
        const res = { total: 0, scripts: 0, css: 0, images: 0, fonts: 0, totalKB: 0 };
        for (const e of entries) {
          const r = e as PerformanceResourceTiming;
          res.total++;
          res.totalKB += Math.round((r.transferSize || 0) / 1024);
          if (r.name.match(/\.js/)) res.scripts++;
          else if (r.name.match(/\.css/)) res.css++;
          else if (r.name.match(/\.(avif|webp|jpg|png|svg)/)) res.images++;
          else if (r.name.match(/\.(woff2?|ttf|otf)/)) res.fonts++;
        }
        res.totalKB = Math.round(res.totalKB);
        return res;
      });

      const paintMetrics = await page.evaluate(() => {
        const paints = performance.getEntriesByType('paint');
        const fcp = paints.find(p => p.name === 'first-contentful-paint');
        return { fcp: fcp ? Math.round(fcp.startTime) : 0 };
      });

      const lcp = await page.evaluate(() => {
        return new Promise<number>((resolve) => {
          let lastLcp = 0;
          const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            lastLcp = Math.round(entries[entries.length - 1].startTime);
          });
          observer.observe({ type: 'largest-contentful-paint', buffered: true });
          setTimeout(() => { observer.disconnect(); resolve(lastLcp); }, 500);
        });
      });

      const cls = await page.evaluate(() => {
        return new Promise<number>((resolve) => {
          let score = 0;
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!(entry as any).hadRecentInput) {
                score += (entry as any).value;
              }
            }
          });
          observer.observe({ type: 'layout-shift', buffered: true });
          setTimeout(() => { observer.disconnect(); resolve(Math.round(score * 1000) / 1000); }, 500);
        });
      });

      results.push({
        name,
        path,
        loadTime,
        ttfb: navTiming.ttfb,
        fcp: paintMetrics.fcp,
        lcp,
        cls,
        domInteractive: navTiming.domInteractive,
        domContentLoaded: navTiming.domContentLoaded,
        loadEvent: navTiming.loadEvent,
        transferKB: navTiming.transferSize,
        resources: resources.total,
        scripts: resources.scripts,
        css: resources.css,
        images: resources.images,
        fonts: resources.fonts,
        totalKB: resources.totalKB,
      });
    });
  }

  test.afterAll(async () => {
    const outPath = resolve('tmp/performance-report.json');
    writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), pages: results }, null, 2));
    console.log(`\n✅ Report saved to ${outPath}`);
  });
});
