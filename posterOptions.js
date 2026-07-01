const { STYLES, getPageDimensions } = require('./stylePresets');

function normalizeHex(hex) {
  if (!hex || typeof hex !== 'string') return null;
  const value = hex.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(value)) return null;
  return value.toLowerCase();
}

function parseOptions(params) {
  const {
    url,
    size = 'a4',
    orientation = 'portrait',
    title = '',
    subtitle = '',
    style = 'classic',
    primary_color,
    logo_position = 'top',
    qr_size_percent = 50,
    logoBuffer = null,
    logoInQR = true,
  } = params;

  const styleConfig = STYLES[style] || STYLES.classic;
  const page = getPageDimensions(size, orientation);

  // Выбранный пользователем цвет всегда главный
  const primaryColor = normalizeHex(primary_color) || styleConfig.colors.accent;

  // Фон: только «Дерзкий» заливается выбранным цветом
  const bgColor = style === 'bold' ? primaryColor : styleConfig.colors.background;

  const textColor = style === 'bold' ? '#ffffff' : styleConfig.colors.text;
  const qrDark = style === 'bold' ? '#ffffff' : styleConfig.colors.qr;
  const qrLight = style === 'bold' ? primaryColor : bgColor;

  return {
    url,
    page,
    title: (title || '').substring(0, 100),
    subtitle: (subtitle || '').substring(0, 200),
    style,
    styleConfig,
    primaryColor,
    bgColor,
    textColor,
    qrDark,
    qrLight,
    logoBuffer: logoInQR ? logoBuffer : null,
    logoPosition: logo_position,
    logoBufferSeparate: !logoInQR ? logoBuffer : null,
    qrSizePercent: Number(qr_size_percent) || 50,
  };
}

module.exports = { parseOptions, normalizeHex };
