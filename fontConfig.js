const path = require('path');
const fs = require('fs');

const FONTS_DIR = path.join(__dirname, 'fonts');
const DEJAVU_DIR = path.join(__dirname, 'node_modules/dejavu-fonts-ttf/ttf');

const FONT_SOURCES = {
  'Inter-Regular': [
    path.join(FONTS_DIR, 'Inter-Regular.ttf'),
    path.join(DEJAVU_DIR, 'DejaVuSans.ttf'),
    path.join(FONTS_DIR, 'Inter-Regular.woff'),
    path.join(__dirname, 'node_modules/@fontsource/inter/files/inter-cyrillic-400-normal.woff'),
  ],
  'Inter-Bold': [
    path.join(FONTS_DIR, 'Inter-Bold.ttf'),
    path.join(DEJAVU_DIR, 'DejaVuSans-Bold.ttf'),
    path.join(FONTS_DIR, 'Inter-Bold.woff'),
    path.join(__dirname, 'node_modules/@fontsource/inter/files/inter-cyrillic-700-normal.woff'),
  ],
  'Roboto-Regular': [
    path.join(FONTS_DIR, 'Roboto-Regular.ttf'),
    path.join(DEJAVU_DIR, 'DejaVuSans.ttf'),
    path.join(FONTS_DIR, 'Roboto-Regular.woff'),
    path.join(__dirname, 'node_modules/@fontsource/roboto/files/roboto-cyrillic-400-normal.woff'),
  ],
  'Roboto-Bold': [
    path.join(FONTS_DIR, 'Roboto-Bold.ttf'),
    path.join(DEJAVU_DIR, 'DejaVuSans-Bold.ttf'),
    path.join(FONTS_DIR, 'Roboto-Bold.woff'),
    path.join(__dirname, 'node_modules/@fontsource/roboto/files/roboto-cyrillic-700-normal.woff'),
  ],
};

function resolveFontPath(name) {
  for (const candidate of FONT_SOURCES[name] || []) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function registerPdfFonts(doc) {
  const registered = {};
  for (const name of Object.keys(FONT_SOURCES)) {
    const fontPath = resolveFontPath(name);
    if (fontPath) {
      doc.registerFont(name, fontPath);
      registered[name] = fontPath;
    }
  }
  return registered;
}

function getFont(name) {
  if (resolveFontPath(name)) return name;
  throw new Error('Шрифты с кириллицей не найдены. Выполните: npm install');
}

function ensureFontsInstalled() {
  const resolved = Object.fromEntries(
    Object.keys(FONT_SOURCES).map((name) => [name, resolveFontPath(name)])
  );
  const missing = Object.entries(resolved).filter(([, p]) => !p).map(([n]) => n);

  if (missing.length) {
    console.error(`⚠ Не найдены шрифты: ${missing.join(', ')}`);
    return false;
  }

  console.log('✓ Шрифты PDF (кириллица):', resolved['Inter-Regular']);
  return true;
}

module.exports = { FONTS_DIR, registerPdfFonts, getFont, resolveFontPath, ensureFontsInstalled };
