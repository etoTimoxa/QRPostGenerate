const fs = require('fs');
const path = require('path');

const fontsDir = path.join(__dirname, '..', 'fonts');

const fontMappings = [
  {
    src: require.resolve('@fontsource/inter/files/inter-cyrillic-400-normal.woff'),
    dest: 'Inter-Regular.woff',
  },
  {
    src: require.resolve('@fontsource/inter/files/inter-cyrillic-700-normal.woff'),
    dest: 'Inter-Bold.woff',
  },
  {
    src: require.resolve('@fontsource/roboto/files/roboto-cyrillic-400-normal.woff'),
    dest: 'Roboto-Regular.woff',
  },
  {
    src: require.resolve('@fontsource/roboto/files/roboto-cyrillic-700-normal.woff'),
    dest: 'Roboto-Bold.woff',
  },
];

if (!fs.existsSync(fontsDir)) {
  fs.mkdirSync(fontsDir, { recursive: true });
}

console.log('Копирование шрифтов с кириллицей из @fontsource...\n');

for (const { src, dest } of fontMappings) {
  const destPath = path.join(fontsDir, dest);
  try {
    fs.copyFileSync(src, destPath);
    console.log(`✓ ${dest}`);
  } catch (err) {
    console.error(`✗ ${dest}: ${err.message}`);
  }
}

console.log('\nГотово. Шрифты сохранены в fonts/');
console.log('PDFKit поддерживает WOFF — TTF не обязателен.');
