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

test('generate PageSpeed screenshot', async ({ page, browser }) => {
  const results = [];

  for (const { path, name } of PAGES) {
    const client = await page.context().newCDPSession(page);
    await client.send('Performance.enable');
    await page.goto(path, { waitUntil: 'load' });
    await page.waitForLoadState('networkidle');

    const navTiming = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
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
        const r = e;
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
      return new Promise((resolve) => {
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
      return new Promise((resolve) => {
        let score = 0;
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) score += entry.value;
          }
        });
        observer.observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => { observer.disconnect(); resolve(Math.round(score * 1000) / 1000); }, 500);
      });
    });

    results.push({
      name, path,
      ttfb: navTiming.ttfb, fcp: paintMetrics.fcp, lcp, cls,
      domInteractive: navTiming.domInteractive,
      domContentLoaded: navTiming.domContentLoaded,
      loadEvent: navTiming.loadEvent,
      transferKB: navTiming.transferSize,
      totalKB: resources.totalKB,
      scripts: resources.scripts, css: resources.css,
      images: resources.images, fonts: resources.fonts,
      resources: resources.total,
    });
  }

  // --- Helpers ---
  function scoreColor(s) { return s >= 90 ? '#0cce6b' : s >= 50 ? '#ffa400' : '#ff4e42'; }
  function calcScore(p) {
    let s = 100;
    if (p.ttfb > 600) s -= 15; else if (p.ttfb > 300) s -= 5;
    if (p.lcp > 2500) s -= 25; else if (p.lcp > 1000) s -= 10;
    if (p.fcp > 1800) s -= 15; else if (p.fcp > 1000) s -= 5;
    if (p.cls > 0.25) s -= 20; else if (p.cls > 0.1) s -= 10;
    if (p.scripts > 3) s -= 10; else if (p.scripts > 1) s -= 5;
    if (p.totalKB > 500) s -= 10; else if (p.totalKB > 200) s -= 5;
    return Math.max(0, Math.min(100, s));
  }
  function grade(v, t) { return v <= t[0] ? 'good' : v <= t[1] ? 'average' : 'poor'; }
  function gradeColor(g) { return g === 'good' ? '#0cce6b' : g === 'average' ? '#ffa400' : '#ff4e42'; }
  function gradeLabel(g) { return g === 'good' ? 'Bom' : g === 'average' ? 'Médio' : 'Ruim'; }

  const overallScore = Math.round(results.reduce((s, p) => s + calcScore(p), 0) / results.length);
  const avgTTFB = Math.round(results.reduce((s, p) => s + p.ttfb, 0) / results.length);
  const avgFCP = Math.round(results.reduce((s, p) => s + p.fcp, 0) / results.length);
  const avgLCP = Math.round(results.reduce((s, p) => s + p.lcp, 0) / results.length);
  const avgCLS = (results.reduce((s, p) => s + p.cls, 0) / results.length).toFixed(3);

  function ring(score, size, stroke, fontSize) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const offset = c - (score / 100) * c;
    const col = scoreColor(score);
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#e8eaed" stroke-width="${stroke}"/>
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="${stroke}"
        stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round"
        transform="rotate(-90 ${size/2} ${size/2})"/>
      <text x="${size/2}" y="${size/2 + fontSize/3}" text-anchor="middle" font-size="${fontSize}" font-weight="700" fill="${col}">${score}</text>
    </svg>`;
  }

  function metricPill(value, thresholds, unit) {
    const g = grade(value, thresholds);
    const col = gradeColor(g);
    const label = gradeLabel(g);
    return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
      <span style="background:${col};color:#fff;font-size:10px;font-weight:600;padding:2px 8px;border-radius:20px;text-transform:uppercase">${label}</span>
      <span style="font-size:20px;font-weight:700;color:#202124">${value}${unit}</span>
    </div>`;
  }

  const pageCards = results.map(p => {
    const sc = calcScore(p);
    return `<div style="background:#fff;border-radius:12px;padding:20px;margin-bottom:12px;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
        ${ring(sc, 56, 5, 16)}
        <div>
          <div style="font-size:16px;font-weight:700;color:#202124">${p.name}</div>
          <div style="font-size:12px;color:#80868b">${p.path}</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px">
        <div style="background:#f8f9fa;border-radius:8px;padding:10px">
          <div style="font-size:10px;color:#80868b;text-transform:uppercase;margin-bottom:4px">TTFB</div>
          ${metricPill(p.ttfb, [200, 600], 'ms')}
        </div>
        <div style="background:#f8f9fa;border-radius:8px;padding:10px">
          <div style="font-size:10px;color:#80868b;text-transform:uppercase;margin-bottom:4px">FCP</div>
          ${metricPill(p.fcp, [1000, 1800], 'ms')}
        </div>
        <div style="background:#f8f9fa;border-radius:8px;padding:10px">
          <div style="font-size:10px;color:#80868b;text-transform:uppercase;margin-bottom:4px">LCP</div>
          ${metricPill(p.lcp, [1000, 2500], 'ms')}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
        <div style="background:#f8f9fa;border-radius:8px;padding:10px">
          <div style="font-size:10px;color:#80868b;text-transform:uppercase;margin-bottom:4px">CLS</div>
          ${metricPill(p.cls, [0.1, 0.25], '')}
        </div>
        <div style="background:#f8f9fa;border-radius:8px;padding:10px">
          <div style="font-size:10px;color:#80868b;text-transform:uppercase;margin-bottom:4px">DOM Interactive</div>
          ${metricPill(p.domInteractive, [1000, 3000], 'ms')}
        </div>
        <div style="background:#f8f9fa;border-radius:8px;padding:10px">
          <div style="font-size:10px;color:#80868b;text-transform:uppercase;margin-bottom:4px">Total Size</div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
            <span style="background:${p.totalKB <= 200 ? '#0cce6b' : p.totalKB <= 500 ? '#ffa400' : '#ff4e42'};color:#fff;font-size:10px;font-weight:600;padding:2px 8px;border-radius:20px;text-transform:uppercase">${p.totalKB <= 200 ? 'Bom' : p.totalKB <= 500 ? 'Médio' : 'Ruim'}</span>
            <span style="font-size:20px;font-weight:700;color:#202124">${p.totalKB}KB</span>
          </div>
        </div>
      </div>
      <div style="display:flex;gap:16px;margin-top:12px;padding-top:12px;border-top:1px solid #e8eaed;font-size:12px;color:#80868b">
        <span>📜 ${p.scripts} JS</span>
        <span>🎨 ${p.css} CSS</span>
        <span>🖼️ ${p.images} IMG</span>
        <span>🔤 ${p.fonts} FONTS</span>
        <span>📦 ${p.resources} recursos</span>
      </div>
    </div>`;
  }).join('');

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=1200"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Google Sans',system-ui,-apple-system,sans-serif;background:#f8f9fa;color:#202124;width:1200px}
</style>
</head>
<body>
  <div style="background:linear-gradient(135deg,#1a73e8 0%,#174ea6 100%);padding:32px 40px;color:#fff">
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:8px">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span style="font-size:22px;font-weight:500">PageSpeed Insights</span>
    </div>
    <div style="font-size:13px;opacity:0.8">Hospital Santo Antônio — Auditoria de Performance</div>
  </div>

  <div style="padding:24px 40px 40px">
    <div style="background:#fff;border-radius:16px;padding:32px;margin-bottom:24px;box-shadow:0 1px 3px rgba(0,0,0,0.08);display:flex;align-items:center;gap:40px">
      <div style="text-align:center">
        ${ring(overallScore, 160, 12, 44)}
        <div style="margin-top:8px;font-size:14px;color:#5f6368">Pontuação Geral</div>
      </div>
      <div style="flex:1">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:20px">
          <div>
            <div style="font-size:11px;color:#80868b;text-transform:uppercase;margin-bottom:6px">Páginas</div>
            <div style="font-size:36px;font-weight:700;color:#1a73e8">${results.length}</div>
          </div>
          <div>
            <div style="font-size:11px;color:#80868b;text-transform:uppercase;margin-bottom:6px">TTFB Médio</div>
            <div style="font-size:36px;font-weight:700;color:${scoreColor(100 - avgTTFB / 6)}">${avgTTFB}ms</div>
          </div>
          <div>
            <div style="font-size:11px;color:#80868b;text-transform:uppercase;margin-bottom:6px">LCP Médio</div>
            <div style="font-size:36px;font-weight:700;color:${scoreColor(100 - avgLCP / 25)}">${avgLCP}ms</div>
          </div>
          <div>
            <div style="font-size:11px;color:#80868b;text-transform:uppercase;margin-bottom:6px">CLS Médio</div>
            <div style="font-size:36px;font-weight:700;color:${avgCLS <= 0.1 ? '#0cce6b' : avgCLS <= 0.25 ? '#ffa400' : '#ff4e42'}">${avgCLS}</div>
          </div>
        </div>
        <div style="margin-top:16px;display:flex;gap:24px;font-size:12px;color:#5f6368">
          <div style="display:flex;align-items:center;gap:6px"><div style="width:10px;height:10px;border-radius:50%;background:#0cce6b"></div> Bom (≥90)</div>
          <div style="display:flex;align-items:center;gap:6px"><div style="width:10px;height:10px;border-radius:50%;background:#ffa400"></div> Médio (50–89)</div>
          <div style="display:flex;align-items:center;gap:6px"><div style="width:10px;height:10px;border-radius:50%;background:#ff4e42"></div> Ruim (&lt;50)</div>
        </div>
      </div>
    </div>

    <div style="background:#fff;border-radius:12px;padding:16px 20px;margin-bottom:24px;box-shadow:0 1px 3px rgba(0,0,0,0.08);display:flex;gap:32px;font-size:12px;color:#5f6368">
      <div><strong>TTFB</strong> — Time to First Byte (≤200ms bom, ≤600ms médio)</div>
      <div><strong>FCP</strong> — First Contentful Paint (≤1000ms bom, ≤1800ms médio)</div>
      <div><strong>LCP</strong> — Largest Contentful Paint (≤1000ms bom, ≤2500ms médio)</div>
      <div><strong>CLS</strong> — Cumulative Layout Shift (≤0.1 bom, ≤0.25 médio)</div>
    </div>

    ${pageCards}

    <div style="text-align:center;padding:20px;font-size:11px;color:#80868b;margin-top:16px">
      Hospital Santo Antônio — Gerado automaticamente via Playwright · ${new Date().toLocaleString('pt-BR')}
    </div>
  </div>
</body>
</html>`;

  const htmlPath = resolve('tmp/pagespeed-screenshot.html');
  writeFileSync(htmlPath, html);

  // Screenshot with new browser context
  const screenshotPage = await browser.newPage();
  await screenshotPage.setViewportSize({ width: 1200, height: 800 });
  await screenshotPage.goto(`file:///${htmlPath.replace(/\\/g, '/')}`, { waitUntil: 'load' });
  await screenshotPage.waitForTimeout(500);

  const imgPath = resolve('tmp/pagespeed-report.png');
  await screenshotPage.screenshot({ path: imgPath, fullPage: true });
  await screenshotPage.close();

  console.log(`\n✅ Imagem gerada: ${imgPath}`);
});
