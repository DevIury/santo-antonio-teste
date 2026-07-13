import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const OUTPUT_DIR = path.resolve('public/images');
const LOGO_PATH = path.resolve('public/logo.png');

const news = [
  {
    name: 'news-hemodialise',
    bgColor: { r: 21, g: 130, b: 146 },    // #158292 primary
    label: 'HEMODIÁLISE',
    sublabel: 'Nova Unidade',
  },
  {
    name: 'news-vantagens',
    bgColor: { r: 6, g: 84, b: 98 },       // #065462 hover
    label: '+ VANTAGENS',
    sublabel: '6 Anos',
  },
  {
    name: 'news-carreiras',
    bgColor: { r: 53, g: 85, b: 117 },     // #355575 text
    label: 'CARREIRAS',
    sublabel: 'Trabalhe Conosco',
  },
];

async function createNewsImage({ name, bgColor, label, sublabel }) {
  const width = 1200;
  const height = 630;

  // Create background with gradient effect
  const svgBg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:rgb(${bgColor.r},${bgColor.g},${bgColor.b})"/>
          <stop offset="100%" style="stop-color:rgb(${Math.max(0, bgColor.r - 30)},${Math.max(0, bgColor.g - 30)},${Math.max(0, bgColor.b - 30)})"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#bg)"/>
      <!-- Decorative circles -->
      <circle cx="${width - 100}" cy="100" r="200" fill="rgba(255,255,255,0.05)"/>
      <circle cx="${width - 50}" cy="150" r="150" fill="rgba(255,255,255,0.03)"/>
      <circle cx="80" cy="${height - 80}" r="120" fill="rgba(255,255,255,0.04)"/>
    </svg>
  `;

  const bgBuffer = Buffer.from(svgBg);
  const bgImage = await sharp(bgBuffer).png().toBuffer();

  // Load and resize logo (white version for dark bg)
  const logo = await sharp(path.resolve('public/images/logo.avif'))
    .resize(280, null, { fit: 'contain' })
    .modulate({ brightness: 3 })  // Make it white-ish
    .toBuffer();

  // Create text SVG
  const textSvg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <text x="${width / 2}" y="${height / 2 - 30}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="72" font-weight="800" fill="white" letter-spacing="4">${label}</text>
      <text x="${width / 2}" y="${height / 2 + 50}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="36" font-weight="400" fill="rgba(255,255,255,0.75)" letter-spacing="2">${sublabel}</text>
      <line x1="${width / 2 - 60}" y1="${height / 2 + 80}" x2="${width / 2 + 60}" y2="${height / 2 + 80}" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>
    </svg>
  `;
  const textBuffer = Buffer.from(textSvg);
  const textImage = await sharp(textBuffer).png().toBuffer();

  // Composite: bg + text
  const withText = await sharp(bgImage)
    .composite([{ input: textBuffer, top: 0, left: 0 }])
    .png()
    .toBuffer();

  // Composite: + logo at bottom
  const final = await sharp(withText)
    .composite([{ input: logo, top: height - 100, left: width / 2 - 140 }])
    .avif({ quality: 80 })
    .toFile(path.join(OUTPUT_DIR, `${name}.avif`));

  console.log(`Created ${name}.avif (${final.size} bytes)`);
}

async function main() {
  console.log('Creating news images...\n');
  for (const item of news) {
    await createNewsImage(item);
  }
  console.log('\nDone!');
}

main().catch((err) => { console.error(err); process.exit(1); });
