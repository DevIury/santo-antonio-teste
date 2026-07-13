import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const IMAGES_DIR = path.resolve('public/images');
const ASSETS_DIR = path.resolve('src/assets/images');

// Imagens pesadas do Histórico que precisam de compressão agressiva
const HEAVY_IMAGES = [
  'Quadro-5',
  'HSA-2',
  'Imagem-14',
  'HSA-11',
  'FOTO-ORIGINAL',
  'HSA-1',
  'HSA-14-1',
  'hero-hospital',
];

// Qualidade reduzida de 80 → 60, max-width 1200px
const AVIF_OPTIONS = { quality: 60, effort: 4 };
const MAX_WIDTH = 1200;

async function recompress(name) {
  const inputPath = path.join(IMAGES_DIR, `${name}.avif`);
  if (!fs.existsSync(inputPath)) {
    console.log(`  SKIP  ${name}.avif (não encontrado)`);
    return;
  }

  const sizeBefore = fs.statSync(inputPath).size;

  const meta = await sharp(inputPath).metadata();
  const needsResize = meta.width > MAX_WIDTH;

  let pipeline = sharp(inputPath);
  if (needsResize) {
    pipeline = pipeline.resize({ width: MAX_WIDTH, withoutEnlargement: true });
  }
  pipeline = pipeline.avif(AVIF_OPTIONS);

  const tmpPath = path.join(IMAGES_DIR, `${name}.avif.tmp`);
  await pipeline.toFile(tmpPath);

  const sizeAfter = fs.statSync(tmpPath).size;
  const reduction = Math.round((1 - sizeAfter / sizeBefore) * 100);

  // Replace original
  fs.unlinkSync(inputPath);
  fs.renameSync(tmpPath, inputPath);

  // Copy to assets
  const assetPath = path.join(ASSETS_DIR, `${name}.avif`);
  if (fs.existsSync(assetPath)) {
    fs.copyFileSync(inputPath, assetPath);
  }

  console.log(`  ✅  ${name}.avif: ${Math.round(sizeBefore/1024)}KB → ${Math.round(sizeAfter/1024)}KB (-${reduction}%)`);
}

async function main() {
  console.log('Recompressando imagens pesadas (quality 80 → 60, max-width 1200px)...\n');

  for (const name of HEAVY_IMAGES) {
    await recompress(name);
  }

  // Summary
  console.log('\n📊 Tamanho total das imagens:');
  const files = fs.readdirSync(IMAGES_DIR).filter(f => f.endsWith('.avif'));
  let totalKB = 0;
  for (const f of files) {
    const kb = Math.round(fs.statSync(path.join(IMAGES_DIR, f)).size / 1024);
    totalKB += kb;
  }
  console.log(`   ${files.length} imagens: ${totalKB}KB total`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
