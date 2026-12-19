import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const IMG_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'svg'];
const SEARCH_DIRS = ['images', 'src/img', '.'];

const LOGO_BASES = ['logo'];
const BG_BASES = ['bg', 'background'];

function findByBaseNames(baseNames) {
  for (const dir of SEARCH_DIRS) {
    for (const base of baseNames) {
      for (const ext of IMG_EXTS) {
        const rel = dir === '.' ? `${base}.${ext}` : path.posix.join(dir, `${base}.${ext}`);
        const full = path.resolve(process.cwd(), rel);
        if (fs.existsSync(full)) return full;
      }
    }
  }
  return null;
}

/**
 * Encodes one or more PNG Buffers into a valid multi-resolution Windows .ico Buffer.
 * Modern browsers and MikroTik routers fully support PNG-compressed frames inside .ico.
 */
function encodePngsToIco(pngEntries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngEntries.length, 4);

  const dirEntries = [];
  let offset = 6 + pngEntries.length * 16;

  for (const { size, buffer } of pngEntries) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    dirEntries.push(entry);
    offset += buffer.length;
  }

  return Buffer.concat([header, ...dirEntries, ...pngEntries.map((e) => e.buffer)]);
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function processLogo(inputPath) {
  const outIco = path.resolve(process.cwd(), 'src/favicon.ico');
  const outLogo = path.resolve(process.cwd(), 'src/img/favicon-150x150.png');
  const prevIcoSize = fs.existsSync(outIco) ? fs.statSync(outIco).size : 0;
  const prevLogoSize = fs.existsSync(outLogo) ? fs.statSync(outLogo).size : 0;

  const inputBuffer = fs.readFileSync(inputPath);
  const icoSizes = [16, 32, 48];
  const pngEntries = [];

  for (const size of icoSizes) {
    const buffer = await sharp(inputBuffer)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9, palette: true, effort: 10 })
      .toBuffer();
    pngEntries.push({ size, buffer });
  }

  const icoBuffer = encodePngsToIco(pngEntries);
  fs.mkdirSync(path.dirname(outIco), { recursive: true });
  fs.writeFileSync(outIco, icoBuffer);

  const logoBuffer = await sharp(inputBuffer)
    .resize(150, 150, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9, palette: true, effort: 10 })
    .toBuffer();
  fs.mkdirSync(path.dirname(outLogo), { recursive: true });
  fs.writeFileSync(outLogo, logoBuffer);

  console.log(`[assets] Logo sumber     : ${path.relative(process.cwd(), inputPath)}`);
  console.log(`[assets] -> src/favicon.ico            : ${formatKB(prevIcoSize)} -> ${formatKB(icoBuffer.length)} [16, 32, 48px]`);
  console.log(`[assets] -> src/img/favicon-150x150.png: ${formatKB(prevLogoSize)} -> ${formatKB(logoBuffer.length)} [150x150px]`);
}

async function processBackground(inputPath) {
  const outBg = path.resolve(process.cwd(), 'src/img/bg.webp');
  const prevBgSize = fs.existsSync(outBg) ? fs.statSync(outBg).size : 0;
  const inputBuffer = fs.readFileSync(inputPath);

  const bgBuffer = await sharp(inputBuffer)
    .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 72, effort: 6 })
    .toBuffer();

  fs.mkdirSync(path.dirname(outBg), { recursive: true });
  fs.writeFileSync(outBg, bgBuffer);

  console.log(`[assets] Background sumber: ${path.relative(process.cwd(), inputPath)}`);
  console.log(`[assets] -> src/img/bg.webp            : ${formatKB(prevBgSize || inputBuffer.length)} -> ${formatKB(bgBuffer.length)} [max 1280px, WebP]`);
}

async function main() {
  const arg = process.argv[2];
  let didWork = false;

  console.log('\n[assets] === Optimasi Aset MikroTik Hotspot ===');

  if (arg) {
    const resolved = path.resolve(process.cwd(), arg);
    if (!fs.existsSync(resolved)) {
      throw new Error(`File gambar tidak ditemukan: ${arg}`);
    }
    const base = path.basename(resolved, path.extname(resolved)).toLowerCase();
    if (BG_BASES.includes(base)) {
      await processBackground(resolved);
    } else {
      await processLogo(resolved);
    }
    didWork = true;
  } else {
    const logoPath = findByBaseNames(LOGO_BASES) || (fs.existsSync('src/img/favicon-150x150.png') ? path.resolve('src/img/favicon-150x150.png') : null);
    if (logoPath) {
      await processLogo(logoPath);
      didWork = true;
    }

    const bgPath = findByBaseNames(BG_BASES);
    if (bgPath) {
      await processBackground(bgPath);
      didWork = true;
    }
  }

  if (!didWork) {
    throw new Error(
      'Tidak menemukan file logo/background.\nLetakkan logo.png atau bg.jpg di images/, src/img/, atau jalankan:\n  npm run assets -- path/ke/gambar.png'
    );
  }

  console.log('[assets] ✔ Selesai! Jalankan "npm run build" untuk update dist/.\n');
}

main().catch((err) => {
  console.error(`\n[assets] Error: ${err.message}\n`);
  process.exit(1);
});
