import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const jsonPath = resolve(__dirname, '../tmp/performance-report.json');
const outDir = resolve(__dirname, '../tmp');
const outPath = resolve(outDir, 'performance-report.html');

if (!existsSync(jsonPath)) {
  console.error('❌ Run `npm run test:report` first to generate the JSON data.');
  process.exit(1);
}

const data = JSON.parse(readFileSync(jsonPath, 'utf-8'));
const pages = data.pages;

function scoreColor(score, invert = false) {
  const s = invert ? 100 - score : score;
  if (s >= 90) return '#0cce6b';
  if (s >= 50) return '#ffa400';
  return '#ff4e42';
}

function metricGrade(value, thresholds) {
  if (value <= thresholds[0]) return 'good';
  if (value <= thresholds[1]) return 'average';
  return 'poor';
}

function calcScore(page) {
  let score = 100;
  if (page.ttfb > 600) score -= 15;
  else if (page.ttfb > 300) score -= 5;
  if (page.lcp > 2500) score -= 25;
  else if (page.lcp > 1000) score -= 10;
  if (page.fcp > 1800) score -= 15;
  else if (page.fcp > 1000) score -= 5;
  if (page.cls > 0.25) score -= 20;
  else if (page.cls > 0.1) score -= 10;
  if (page.scripts > 3) score -= 10;
  else if (page.scripts > 1) score -= 5;
  if (page.totalKB > 500) score -= 10;
  else if (page.totalKB > 200) score -= 5;
  return Math.max(0, Math.min(100, score));
}

const overallScore = Math.round(pages.reduce((sum, p) => sum + calcScore(p), 0) / pages.length);

function ringSVG(score, size = 120, stroke = 8) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#e0e0e0" stroke-width="${stroke}" />
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${scoreColor(score)}" stroke-width="${stroke}"
        stroke-dasharray="${c}" stroke-dashoffset="${offset}"
        stroke-linecap="round" transform="rotate(-90 ${size/2} ${size/2})" />
      <text x="${size/2}" y="${size/2 + 6}" text-anchor="middle" font-size="28" font-weight="700" fill="${scoreColor(score)}">${score}</text>
    </svg>`;
}

function badgeHTML(value, thresholds, unit = 'ms') {
  const grade = metricGrade(value, thresholds);
  const colors = { good: '#0cce6b', average: '#ffa400', poor: '#ff4e42' };
  const labels = { good: 'Bom', average: 'Médio', poor: 'Ruim' };
  return `<span class="badge" style="background:${colors[grade]}">${labels[grade]}</span> <span class="metric-value">${value}${unit}</span>`;
}

const pagesHTML = pages.map(p => {
  const score = calcScore(p);
  return `
    <div class="page-card">
      <div class="page-header">
        <div class="page-ring">${ringSVG(score, 90, 6)}</div>
        <div class="page-info">
          <h3>${p.name}</h3>
          <code>${p.path}</code>
        </div>
      </div>
      <div class="metrics-grid">
        <div class="metric">
          <div class="metric-label">TTFB</div>
          ${badgeHTML(p.ttfb, [200, 600])}
        </div>
        <div class="metric">
          <div class="metric-label">FCP</div>
          ${badgeHTML(p.fcp, [1000, 1800])}
        </div>
        <div class="metric">
          <div class="metric-label">LCP</div>
          ${badgeHTML(p.lcp, [1000, 2500])}
        </div>
        <div class="metric">
          <div class="metric-label">CLS</div>
          ${badgeHTML(p.cls, [0.1, 0.25], '')}
        </div>
        <div class="metric">
          <div class="metric-label">DOM Interactive</div>
          ${badgeHTML(p.domInteractive, [1000, 3000])}
        </div>
        <div class="metric">
          <div class="metric-label">Load Event</div>
          ${badgeHTML(p.loadEvent, [1500, 3500])}
        </div>
      </div>
      <div class="resources-bar">
        <div class="res-item"><span class="res-icon">📄</span> ${p.totalKB} KB</div>
        <div class="res-item"><span class="res-icon">📜</span> ${p.scripts} JS</div>
        <div class="res-item"><span class="res-icon">🎨</span> ${p.css} CSS</div>
        <div class="res-item"><span class="res-icon">🖼️</span> ${p.images} IMG</div>
        <div class="res-item"><span class="res-icon">🔤</span> ${p.fonts} FONTS</div>
      </div>
    </div>`;
}).join('\n');

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Relatório de Performance — Hospital Santo Antônio</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #f0f4f8; color: #1a1a2e; line-height: 1.6; }

    .header { background: linear-gradient(135deg, #158292 0%, #065462 100%); color: white; padding: 48px 24px; text-align: center; }
    .header h1 { font-size: 28px; margin-bottom: 8px; }
    .header p { opacity: 0.85; font-size: 14px; }
    .header .date { margin-top: 12px; font-size: 12px; opacity: 0.7; }

    .container { max-width: 960px; margin: 0 auto; padding: 32px 16px; }

    .overall { text-align: center; margin-bottom: 40px; }
    .overall h2 { font-size: 18px; color: #355575; margin-bottom: 16px; }

    .summary-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 40px; }
    .summary-card { background: white; border-radius: 16px; padding: 20px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    .summary-card .label { font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
    .summary-card .value { font-size: 32px; font-weight: 700; margin: 4px 0; }

    .page-card { background: white; border-radius: 16px; padding: 24px; margin-bottom: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    .page-header { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; }
    .page-info h3 { font-size: 18px; color: #102136; }
    .page-info code { font-size: 13px; color: #888; background: #f5f5f5; padding: 2px 8px; border-radius: 4px; }

    .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .metric { background: #f8fafc; border-radius: 10px; padding: 12px; }
    .metric-label { font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
    .metric-value { font-size: 18px; font-weight: 700; color: #1a1a2e; }
    .badge { display: inline-block; font-size: 10px; font-weight: 600; color: white; padding: 2px 8px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.3px; }

    .resources-bar { display: flex; flex-wrap: wrap; gap: 12px; padding-top: 12px; border-top: 1px solid #eee; }
    .res-item { font-size: 13px; color: #555; display: flex; align-items: center; gap: 4px; }
    .res-icon { font-size: 14px; }

    .legend { display: flex; justify-content: center; gap: 24px; margin-bottom: 32px; font-size: 13px; }
    .legend-item { display: flex; align-items: center; gap: 6px; }
    .legend-dot { width: 10px; height: 10px; border-radius: 50%; }

    .footer { text-align: center; padding: 24px; font-size: 12px; color: #aaa; }

    @media (max-width: 640px) {
      .metrics-grid { grid-template-columns: repeat(2, 1fr); }
      .summary-cards { grid-template-columns: repeat(2, 1fr); }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Relatório de Performance</h1>
    <p>Hospital Santo Antônio — Hospital do Seu Coração</p>
    <div class="date">Gerado em: ${new Date(data.generatedAt).toLocaleString('pt-BR')}</div>
  </div>

  <div class="container">
    <div class="overall">
      <h2>Pontuação Geral</h2>
      ${ringSVG(overallScore, 140, 10)}
    </div>

    <div class="legend">
      <div class="legend-item"><div class="legend-dot" style="background:#0cce6b"></div> Bom (≥90)</div>
      <div class="legend-item"><div class="legend-dot" style="background:#ffa400"></div> Médio (50-89)</div>
      <div class="legend-item"><div class="legend-dot" style="background:#ff4e42"></div> Ruim (&lt;50)</div>
    </div>

    <div class="summary-cards">
      <div class="summary-card">
        <div class="label">Páginas Testadas</div>
        <div class="value" style="color:#158292">${pages.length}</div>
      </div>
      <div class="summary-card">
        <div class="label">TTFB Médio</div>
        <div class="value" style="color:${scoreColor(pages.reduce((s,p)=>s+p.ttfb,0)/pages.length, true)}">${Math.round(pages.reduce((s,p)=>s+p.ttfb,0)/pages.length)}ms</div>
      </div>
      <div class="summary-card">
        <div class="label">LCP Médio</div>
        <div class="value" style="color:${scoreColor(pages.reduce((s,p)=>s+p.lcp,0)/pages.length, true)}">${Math.round(pages.reduce((s,p)=>s+p.lcp,0)/pages.length)}ms</div>
      </div>
      <div class="summary-card">
        <div class="label">CLS Médio</div>
        <div class="value" style="color:${scoreColor(pages.reduce((s,p)=>s+p.cls,0)/pages.length, true)}">${(pages.reduce((s,p)=>s+p.cls,0)/pages.length).toFixed(3)}</div>
      </div>
    </div>

    ${pagesHTML}
  </div>

  <div class="footer">
    Hospital Santo Antônio — Relatório gerado automaticamente via Playwright
  </div>
</body>
</html>`;

writeFileSync(outPath, html);
console.log(`✅ Relatório gerado: ${outPath}`);
console.log(`   Abra no navegador: file:///${outPath.replace(/\\/g, '/')}`);
