#!/usr/bin/env node
/*
  Generate launcher icons from assets/logo.jpg into android mipmap folders.
  Requires jimp. Run: yarn add --dev jimp
  Run script from project root: node scripts/generate-icons.js
*/
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const sourceImage = path.join(projectRoot, 'assets', 'logo.jpg');
const resBase = path.join(projectRoot, 'android', 'app', 'src', 'main', 'res');

const mipmapSizes = {
  'mipmap-mdpi': 48,
  'mipmap-hdpi': 72,
  'mipmap-xhdpi': 96,
  'mipmap-xxhdpi': 144,
  'mipmap-xxxhdpi': 192
};

async function ensureDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}

(async function generate() {
  try {
    if (!fs.existsSync(sourceImage)) {
    console.error('Source image not found:', sourceImage);
    process.exit(1);
  }

  const jimpModule = await import('jimp');
  const Jimp = jimpModule && jimpModule.default ? jimpModule.default : jimpModule;

    // Fallback simple copy: copy the source image into each mipmap folder with resource names.
    // NOTE: This does not resize or change format; it's a quick way to ensure the launcher
    // references an image visible on device. For production, generate proper sized PNG/WebP assets.
    for (const [folder] of Object.entries(mipmapSizes)) {
      const outDir = path.join(resBase, folder);
      await ensureDir(outDir);

      const outForeground = path.join(outDir, 'ic_launcher_foreground.jpg');
      const outLauncher = path.join(outDir, 'ic_launcher.jpg');
      const outRound = path.join(outDir, 'ic_launcher_round.jpg');

      fs.copyFileSync(sourceImage, outForeground);
      fs.copyFileSync(sourceImage, outLauncher);
      fs.copyFileSync(sourceImage, outRound);

      console.log('Copied logo to', outForeground);
    }

    console.log('Icon generation finished. Please rebuild the Android app to package the new icons.');
  } catch (err) {
    console.error('Icon generation failed:', err);
    process.exit(2);
  }
})();
