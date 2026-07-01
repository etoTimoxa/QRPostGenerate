const { COLOR_PRESETS } = require('./colorPresets');

const STYLES = {
  classic: {
    id: 'classic',
    name: 'Классический',
    description: 'Белый фон, рамка, логотип сверху, QR по центру',
    colors: { background: '#ffffff', text: '#333333', qr: '#000000', accent: '#333333' },
    fonts: { title: 'Inter-Bold', body: 'Inter-Regular' },
  },
  modern: {
    id: 'modern',
    name: 'Современный',
    description: 'Цветной акцентный блок слева, QR справа',
    colors: { background: '#ffffff', text: '#1a1a1a', qr: '#000000', accent: '#1a365d' },
    fonts: { title: 'Roboto-Bold', body: 'Roboto-Regular' },
  },
  minimal: {
    id: 'minimal',
    name: 'Минимализм',
    description: 'Только QR и короткая подпись, много воздуха',
    colors: { background: '#ffffff', text: '#555555', qr: '#000000', accent: '#555555' },
    fonts: { title: 'Inter-Regular', body: 'Inter-Regular' },
  },
  bold: {
    id: 'bold',
    name: 'Дерзкий',
    description: 'Цветной фон, белый инвертированный QR',
    colors: { background: '#6b21a8', text: '#ffffff', qr: '#ffffff', accent: '#ffffff' },
    fonts: { title: 'Roboto-Bold', body: 'Roboto-Regular' },
  },
  frame: {
    id: 'frame',
    name: 'В рамке',
    description: 'Двойная декоративная рамка, заголовок в плашке',
    colors: { background: '#ffffff', text: '#333333', qr: '#000000', accent: '#800020' },
    fonts: { title: 'Inter-Bold', body: 'Inter-Regular' },
  },
};

const PAGE_SIZES = {
  a4: { width: 595, height: 842, label: 'A4', mm: { width: 210, height: 297 } },
  a3: { width: 842, height: 1191, label: 'A3', mm: { width: 297, height: 420 } },
};

// 20mm margins ≈ 56.7 pt (spec says 20mm for print margins)
const MARGIN_PT = 56.7;
const BLEED_MM = 10;
const BLEED_PT = BLEED_MM * 2.835;

function getPageDimensions(size, orientation) {
  const base = PAGE_SIZES[size] || PAGE_SIZES.a4;
  let width = base.width;
  let height = base.height;
  if (orientation === 'landscape') {
    [width, height] = [height, width];
  }
  return {
    width,
    height,
    margin: MARGIN_PT,
    bleed: BLEED_PT,
    contentWidth: width - MARGIN_PT * 2,
    contentHeight: height - MARGIN_PT * 2,
    label: base.label,
    mm: orientation === 'landscape'
      ? { width: base.mm.height, height: base.mm.width }
      : base.mm,
  };
}

function getStyleList() {
  return Object.values(STYLES).map((style) => ({
    id: style.id,
    name: style.name,
    description: style.description,
    colors: style.colors,
    preview_thumb: generateStyleThumbBase64(style.id),
  }));
}

function generateStyleThumbBase64(styleId) {
  const svgMap = {
    classic: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160"><rect fill="#fff" width="120" height="160"/><rect x="8" y="8" width="104" height="144" fill="none" stroke="#333" stroke-width="1"/><rect x="45" y="20" width="30" height="12" rx="2" fill="#ccc"/><rect x="30" y="55" width="60" height="60" fill="#000"/><rect x="25" y="125" width="70" height="8" rx="1" fill="#666"/></svg>`,
    modern: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160"><rect fill="#fff" width="120" height="160"/><rect x="8" y="8" width="24" height="144" fill="#1a365d"/><rect x="40" y="30" width="70" height="12" fill="#333"/><rect x="40" y="55" width="65" height="65" fill="#000"/><rect x="40" y="130" width="50" height="6" fill="#999"/></svg>`,
    minimal: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160"><rect fill="#fff" width="120" height="160"/><rect x="35" y="50" width="50" height="50" fill="#000"/><rect x="30" y="115" width="60" height="6" fill="#999"/></svg>`,
    bold: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160"><rect fill="#6b21a8" width="120" height="160"/><rect x="20" y="25" width="80" height="14" fill="#fff"/><rect x="30" y="55" width="60" height="60" fill="#fff"/><rect x="25" y="125" width="70" height="8" fill="#fff" opacity="0.8"/></svg>`,
    frame: `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160"><rect fill="#fff" width="120" height="160"/><rect x="10" y="10" width="100" height="140" fill="none" stroke="#800020" stroke-width="1"/><rect x="16" y="16" width="88" height="128" fill="none" stroke="#800020" stroke-width="3"/><rect x="25" y="30" width="70" height="14" fill="#800020"/><rect x="35" y="55" width="50" height="50" fill="#000"/><rect x="12" y="12" width="16" height="16" fill="#ccc"/></svg>`,
  };
  const svg = svgMap[styleId] || svgMap.classic;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

module.exports = {
  STYLES,
  PAGE_SIZES,
  MARGIN_PT,
  BLEED_MM,
  BLEED_PT,
  getPageDimensions,
  getStyleList,
  COLOR_PRESETS,
};
