import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const INPUT_DIR = path.resolve('public');
const OUTPUT_DIR = path.resolve('public/images');
const ASSETS_DIR = path.resolve('src/assets/images');
const TMP_DIR = path.resolve('tmp');

const IMAGES = [
  { file: 'logo.png', name: 'logo', dir: 'public' },
  { file: 'hero-hospital.jpg', name: 'hero-hospital', dir: 'public' },
  { file: 'Quadro-5.jpg', name: 'Quadro-5', dir: 'public/images' },
  { file: 'HSA-2.jpg', name: 'HSA-2', dir: 'public/images' },
  { file: 'FOTO-ORIGINAL.jpg', name: 'FOTO-ORIGINAL', dir: 'public/images' },
  { file: 'Imagem-14.jpg', name: 'Imagem-14', dir: 'public/images' },
  { file: 'HSA-11.jpg', name: 'HSA-11', dir: 'public/images' },
  { file: 'HSA-14-1.jpg', name: 'HSA-14-1', dir: 'public/images' },
  { file: 'HSA-1.jpg', name: 'HSA-1', dir: 'public/images' },
  { file: 'HSA-30-2.jpg', name: 'HSA-30-2', dir: 'public/images' },
  { file: 'Fachada-2.jpg', name: 'Fachada-2', dir: 'public/images' },
  { file: 'relatorio-igualdade-1s2026.jpg', name: 'relatorio-igualdade-1s2026', dir: 'public/images' },
  { file: 'relatorio-igualdade-2s2025.jpg', name: 'relatorio-igualdade-2s2025', dir: 'public/images' },
  { file: '207741_10200192536726284_436838663_n.jpg', name: 'foto-1946', dir: 'public/images' },
  { file: '545064_10200192531406151_170809169_n.jpg', name: 'foto-1930', dir: 'public/images' },
  { file: '53092848_10218317425357172_5639991714115485696_n.jpg', name: 'foto-1920', dir: 'public/images' },
  { file: 'hospital-logo.png', name: 'hospital-logo', dir: 'public/images' },
  { file: 'vantagens-logo.png', name: 'vantagens-logo', dir: 'public/images' },
  { file: 'clinica-logo.png', name: 'clinica-logo', dir: 'public/images' },
];

const AVIF_OPTIONS = { quality: 80, effort: 4 };
const WEBP_OPTIONS = { quality: 80 };

async function ensureDirs() {
  for (const dir of [OUTPUT_DIR, ASSETS_DIR, TMP_DIR]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
}

async function optimizeImage(file, name, dir) {
  const inputPath = path.join(path.resolve(dir), file);

  if (!fs.existsSync(inputPath)) {
    console.log(`  SKIP  ${file} (não encontrado)`);
    return;
  }

  const ext = path.extname(file);
  const baseName = path.basename(file, ext);

  const originalRenamed = path.join(TMP_DIR, `${name}-original${ext}`);
  fs.copyFileSync(inputPath, originalRenamed);
  console.log(`  COPY  ${file} → tmp/${name}-original${ext}`);

  const avifOut = path.join(OUTPUT_DIR, `${name}.avif`);
  await sharp(inputPath)
    .avif(AVIF_OPTIONS)
    .toFile(avifOut);
  console.log(`  AVIF  ${name}.avif (${fs.statSync(avifOut).size} bytes)`);

  const webpOut = path.join(OUTPUT_DIR, `${name}.webp`);
  await sharp(inputPath)
    .webp(WEBP_OPTIONS)
    .toFile(webpOut);
  console.log(`  WEBP  ${name}.webp (${fs.statSync(webpOut).size} bytes)`);

  const tmpAvifCopy = path.join(TMP_DIR, `${name}.avif`);
  fs.copyFileSync(avifOut, tmpAvifCopy);
  console.log(`  TMP   ${name}.avif → tmp/`);
}

async function main() {
  console.log('Otimizando imagens...\n');
  await ensureDirs();

  for (const img of IMAGES) {
    console.log(`[${img.name}]`);
    await optimizeImage(img.file, img.name, img.dir);
    console.log('');
  }

  console.log('Pronto!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
